from datetime import datetime
from sqlalchemy import select

from app.database import AsyncSessionLocal
from app.models.users import User
from app.models.profiles import Profile
from app.core.logger import logger

async def get_profile_by_id(uid: int):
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
            logger.info(f"retrieving user: {uid}'s profile information")
        return {
            "status": True,
            "status_code": 200,
            "data": {
                "display_name": user.display_name,
                "bio": user.bio,
                "age": (datetime.now().year - user.birth_year) if user.birth_year != 0 else 0,
                "gender": user.gender,
                "preferred_gender": user.preferred_gender,
                "interests": user.interests,
                "languages": user.languages
            }            
        }
    except Exception as e:
        error_message = f"error retrieving user: {e}"
        logger.error(error_message)
        return {
            "status": False,
            "status_code": 404,
            "message": error_message
        }
        
async def get_user(key: str|int, exact_match=True, include_password=False):
    """
    Get a user's info by their user username(str) or id(int).
    
    :param key: username or id
    :type key: int|str
    
    :param exact_match: looks for an exact match if `True`. Returns the first row if 
    :type exact_match: int|str
    
    :param include_password: include the stored password hash for authentication
    """
    try:
        async with AsyncSessionLocal() as session:
            if isinstance(key, int):    
                logger.info(f"attempting to retrieve user by id: {key}")
                stmt = select(User).where(User.id == key)
            else:
                logger.info(f"attempting to retrieve user by username: {key}")
                stmt = select(User).where(User.username == key)
                
            user = await session.execute(stmt)
            user = user.scalar_one_or_none() if exact_match else user.scalars().first()
            if not user:
                logger.warning(f"user not found: {key}")
                return None
            
            logger.info(f"user found: {key}")
            if not include_password:
                del user.password
            return user
    except Exception as e:
        error_message = f"error retrieving user: {e}"
        logger.error(error_message)
        return {
            "status": False,
            "status_code": 401,
            "message": error_message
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
            stmt = (
                select(User.username)
                .where(User.username.ilike(f"%{key}%"))
                .order_by(User.username)
                .limit(10)
            )
            result = await session.execute(stmt)
            data = result.scalars().all()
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

async def update_profile_preferences(
    uid: int,
    interests: list[str] | None = None,
    languages: list[str] | None = None,
    preferred_gender: str | None = None,
):
    """Update the provided preferences on a user's profile."""
    try:
        async with AsyncSessionLocal() as session:
            result = await session.execute(
                select(Profile).where(Profile.user_id == uid)
            )
            profile = result.scalar_one_or_none()
            if profile is None:
                logger.warning(f"profile not found for user: {uid}")
                return {
                    "status": False,
                    "status_code": 404,
                    "message": "profile not found",
                }

            if interests is not None:
                profile.interests = interests
            if languages is not None:
                profile.languages = languages
            if preferred_gender is not None:
                profile.preferred_gender = (
                    "a" if preferred_gender.casefold() == "any" else preferred_gender
                )

            await session.commit()
            logger.info(f"updated preferences for user: {uid}")
            return {
                "status": True,
                "status_code": 200,
                "message": "preferences updated",
            }
    except Exception as e:
        error_message = f"error updating profile preferences: {e}"
        logger.error(error_message)
        return {
            "status": False,
            "status_code": 500,
            "message": error_message,
        }