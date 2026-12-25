import asyncio
import uuid
from time import monotonic

from app.database.user import get_user, get_profile_by_id
from app.core.config import settings

from app.redis import getRedis
from app.redis.waitlist import joinWaitlist, leaveWaitlist, filterWaitlist
from app.redis.match import getMatchResult, delMatchResult


# Automatically claims a match:
#   KEYS[1] = match_results hash
#   KEYS[2] = waitlist hash
#   ARGV[1] = candidate username
#   ARGV[2] = match detail string  "{room_id}:{initiator}"
#   ARGV[3] = initiator username
#
# Uses HSETNX to claim candidate's slot — if it's already claimed by another
# initiator, this is a no-op and returns 0. On success, removes both parties
# from the waitlist atomically.
_CLAIM_MATCH_LUA = """
local initiator_cancel = redis.call('HGET', KEYS[4], ARGV[3])
if initiator_cancel and redis.call('HGET', KEYS[3], ARGV[3]) == initiator_cancel then
    return -1
end
local candidate_cancel = redis.call('HGET', KEYS[4], ARGV[1])
if candidate_cancel and redis.call('HGET', KEYS[3], ARGV[1]) == candidate_cancel then
    return 0
end
local claimed = redis.call('HSETNX', KEYS[1], ARGV[1], ARGV[2])
if claimed == 1 then
    redis.call('HDEL', KEYS[2], ARGV[1])
    redis.call('HDEL', KEYS[2], ARGV[3])
end
return claimed
"""

_CLEANUP_XPLORE_LUA = """
if redis.call('HGET', KEYS[1], ARGV[1]) == ARGV[2] then
    redis.call('HDEL', KEYS[1], ARGV[1])
    redis.call('HDEL', KEYS[3], ARGV[1])
end
if redis.call('HGET', KEYS[2], ARGV[1]) == ARGV[2] then
    redis.call('HDEL', KEYS[2], ARGV[1])
end
return 1
"""

POLL_INTERVAL  = 0.5   # seconds between Redis polls
XPLORE_TIMEOUT = settings.XPLORE_TIMEOUT  # includes 20 seconds with all relaxed matching criteria

async def xploreWaitlist(username: str, request_id: str) -> dict:
    user = await get_user(username)
    if user is None:
        return {"status": False, "status_code": 404, "message": "user not found"}
    if isinstance(user, dict) and not user["status"]:
        return user

    profile = await get_profile_by_id(user.id)
    if not profile["status"]:
        return profile

    profile_data = profile["data"]
    gender = profile_data["gender"]
    genders = [gender, profile_data["preferred_gender"]]
    languages = profile_data["languages"]
    interests = profile_data["interests"]

    redis = getRedis()
    await redis.hset("xplore_active", username, request_id)
    await joinWaitlist(
        username=username,
        genders=genders,
        languages=profile_data["languages"],
        interests=profile_data["interests"],
    )

    claim_match = redis.register_script(_CLAIM_MATCH_LUA)
    cleanup_xplore = redis.register_script(_CLEANUP_XPLORE_LUA)
    started_at  = monotonic()
    deadline    = started_at + XPLORE_TIMEOUT

    try:
        while monotonic() < deadline:
            if await redis.hget("xplore_cancelled", username) == request_id:
                return {"status": False, "status_code": 409, "message": "Xplore request cancelled"}

            # 1. Were we matched by someone else?raise
            match_result = await getMatchResult(username)
            if match_result:
                room_id, match_uid = match_result.split(":", 1)
                await delMatchResult(username)
                # leaveWaitlist handled by finally; the Lua script
                # already removed us when the other side claimed the match.
                return {"status": True, "room_id": room_id, "match": match_uid}

            # 2. Try to claim a match ourselves
            elapsed = monotonic() - started_at
            if elapsed >= 20:
                genders = [gender, "a"]
            if elapsed >= 40:
                interests = []
            if elapsed >= 60:
                languages = []

            candidates = await filterWaitlist(
                user_id=username,
                genders=genders,
                languages=languages,
                interests=interests,
            )

            for candidate in candidates:
                room_id      = uuid.uuid4().hex[:6]
                match_detail = f"{room_id}:{username}"

                claimed = await claim_match(
                    keys=["match_results", "waitlist", "xplore_active", "xplore_cancelled"],
                    args=[candidate["username"], match_detail, username],
                )

                if claimed == -1:
                    return {"status": False, "status_code": 409, "message": "Xplore request cancelled"}
                if claimed:
                    # Lua already removed both parties from the waitlist.
                    return {
                        "status":  True,
                        "room_id": room_id,
                        "match":   candidate["username"],
                    }
                # Candidate was sniped by a concurrent initiator — try next.

            await asyncio.sleep(POLL_INTERVAL)

    finally:
        # Only this request may remove its active waitlist entry.
        await cleanup_xplore(
            keys=["xplore_active", "xplore_cancelled", "waitlist"],
            args=[username, request_id],
        )

    return {"status": False, "status_code": 404, "message": "could not find a match."}


async def cancelXplore(username: str, request_id: str) -> None:
    redis = getRedis()
    await redis.hset("xplore_cancelled", username, request_id)
    await leaveWaitlist(username)
    await delMatchResult(username)