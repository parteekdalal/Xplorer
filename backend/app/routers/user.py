from fastapi import APIRouter, Depends, HTTPException

from app.schemas.user import XploreRequest, XploreCancelRequest, UpdatePreferencesRequest
from app.database.auth import get_current_user
from app.database.user import get_user, search_username, get_profile_by_id, update_profile_preferences
from app.database.xplore import cancelXplore, xploreWaitlist

router = APIRouter(prefix='/user', tags=['user'])

@router.get("/me")
async def get_me(token = Depends(get_current_user)):
    return await get_user(token["username"])

@router.get("/{username}")
async def getUser(username: str):
    result = await get_user(username)
    if result is None:
        raise HTTPException(status_code=404, detail="user not found")
    if isinstance(result, dict) and not result["status"]:
        raise HTTPException(status_code=result["status_code"], detail=result["message"])
    return result

@router.get("/s/{username}")
async def searchUsername(username: str):
    result = await search_username(username)
    if result is None:
            raise HTTPException(status_code=404, detail="notG result found")
    if isinstance(result, dict) and not result["status"]:
        raise HTTPException(status_code=result["status_code"], detail=result["message"])
    return result

@router.get("/profile/{username}")
async def getProfile(username: str):
    user = await get_user(username)
    if user is None:
        raise HTTPException(status_code=404, detail="user not found")
    if isinstance(user, dict) and not user["status"]:
        raise HTTPException(status_code=user['status_code'], detail=user['message'])

    result = await get_profile_by_id(user.id)
    if not result["status"]:
        raise HTTPException(status_code=result['status_code'], detail=result['message'])

    return result

@router.post("/xplore")
async def xplore(req: XploreRequest):
    result = await xploreWaitlist(username=req.username, request_id=str(req.request_id))
    if not result["status"]:
        raise HTTPException(status_code=result['status_code'], detail=result['message'])
    return result

@router.post("/xplore/cancel")
async def cancel_xplore(req: XploreCancelRequest):
    await cancelXplore(username=req.username, request_id=str(req.request_id))
    return {"status": True}

@router.put("/preferences")
async def update_preferences(
    req: UpdatePreferencesRequest,
    token=Depends(get_current_user),
):
    result = await update_profile_preferences(
        uid=int(token["uid"]),
        interests=req.interests,
        languages=req.languages,
        preferred_gender=req.preferred_gender,
    )
    if not result["status"]:
        raise HTTPException(
            status_code=result["status_code"],
            detail=result["message"],
        )
    return result

