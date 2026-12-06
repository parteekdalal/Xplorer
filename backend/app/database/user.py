from datetime import datetime
from sqlalchemy import select

from app.database import AsyncSessionLocal
from app.models.users import User
from app.models.profiles import Profile
from app.core.logger import logger

async def get_user_by_id(uid: int):
    """
    Get a user's info by their user id.  
    
    :param key: key
    :type key: int
    """
    try:
        async with AsyncSessionLocal() as session:
            logger.info(f"attempting to retrieve user: {uid}")
            stmt = select(Profile).where(Profile.user_id == uid)
            user = await session.execute(stmt)
            user = user.scalars().first()
            if not user:
                logger.warning(f"user not found: {uid}")
                return {
                    "status": False,
                    "status_code": 404,
                    "message": "user not found"
                }
            logger.info(f"retrieving user - {uid}'s profile information")
            return {
                "status": True,
                "status_code": 200,
                "data": {
                    "email": user.email,
                    "display_name": user.display_name,
                    "bio": user.bio,
                    "age": datetime.now().year - user.birth_year,
                    "gender": user.gender,
                    "interests": user.interests.split(),
                    "languages": user.languages.split()
                }            
            }
    except Exception as e:
        logger.error(f"error retrieving user: {e}")
        return {
            "status": False,
            "status_code": 404,
            "message": f"{e}"
        }
        
async def get_user_by_username(key: str):
    """
    Get a user's info by their user id.  
    
    :param key: key
    :type key: int
    """
    try:
        async with AsyncSessionLocal() as session:
            logger.info(f"attempting to retrieve user: {key}")
            stmt = select(User).where(User.username == key)
            user = await session.execute(stmt)
            user = user.scalars().first()
            if not user:
                logger.warning(f"user not found: {key}")
                return {
                    "status": False,
                    "status_code": 404,
                    "message": "user not found"
                }
            logger.info(f"user found: {key}")
            return get_user_by_id(user.id)
    except Exception as e:
        logger.error(f"error retrieving user: {e}")
        return {
            "status": False,
            "status_code": 404,
            "message": f"{e}"
        }

async def search_username(key: str):
    """
    Search for a username
    
    :param key: key
    :type key: str
    """
    try:
        async with AsyncSessionLocal() as session:
            logger.info(f"searching for usernames containing: {key}")
            stmt = select(User).where(User.username == key)
            result = await session.execute(stmt)
            data = result.all()
            if not data:
                logger.warning(f"no result for: {key}")
                return {
                    "status": False,
                    "status_code": 404,
                    "message": "no result"
                }
            logger.info(f"fetched users with username: {key}")
            return {
                "status": True,
                "status_code": 200,
                "data": data
            }
    except Exception as e:
        logger.error(f"error searching for username: {e}")
        return {
            "status": False,
            "status_code": 404,
            "message": f"{e}"
        }
        
async def check_username(username: str) -> int:
    try:
        async with AsyncSessionLocal() as session:
            logger.info(f"checking for username: {username}")
            result = await session.execute(
                select(User).where(User.username == username)
            )
            availabilty = result.scalar_one_or_none() is None
            return {"availability": int(availabilty)}
    except Exception as e:
        logger.error(f"couldn't check availability for username - {username}: {e}")
        return -1
