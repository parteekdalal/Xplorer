from app.redis import getRedis

async def setMatchResult(username:str, details:str):
    redis = getRedis()
    await redis.hset(
        name="match_results",
        key=username,
        value=details
    )
async def getMatchResult(username:str):
    redis = getRedis()
    return await redis.hget(name="match_results", key=username)

async def delMatchResult(username:str):
    redis = getRedis()
    await redis.hdel("match_results", username)