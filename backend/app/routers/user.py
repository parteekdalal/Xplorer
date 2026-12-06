from fastapi import APIRouter, Depends

from app.schemas.user import XploreRequest
from app.database.auth import get_current_user
from app.database.user import get_user_by_username
from app.database.xplore import xploreWaitlist

router = APIRouter(prefix='/user', tags=['user'])

@router.get("/me")
async def get_me(token = Depends(get_current_user)):
    return await get_user(token["username"])

@router.get("/{username}")
async def get_user(username: str):
    return await get_user_by_username(username)

@router.post("/xplore")
async def xplore(req: XploreRequest):
    result = await xploreWaitlist(
            username=req.username,
            preferred_gender=req.preferred_gender
        )
    return result
