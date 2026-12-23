from app.redis import getRedis

async def createRoom(room_id: str, owner: str):
    redis = getRedis()
    await redis.hset(
        name="rooms",
        key=owner,
        value=room_id
    )

async def getRoomId(owner: str) -> str|None:
    redis = getRedis()
    room = await redis.hget(
        name="rooms",
        key=owner
    )
    return room if room else None