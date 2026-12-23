from redis.asyncio import from_url
from app.core.config import settings
from app.core.logger import logger


redis_client = None

async def init_redis():
    logger.info("Initializing Redis connection...")
    global redis_client
    redis_client = await from_url(settings.REDIS_URL, decode_responses=True)

async def close_redis():
    await redis_client.close()

def getRedis():
    return redis_client
