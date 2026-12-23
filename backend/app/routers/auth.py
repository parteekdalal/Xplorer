from fastapi import APIRouter, HTTPException

from app.database.auth import authLogin, authSignup, guestLogin
from app.database.user import check_username
from app.models import User
from app.schemas.auth import SignupRequest, LoginRequest

router = APIRouter(prefix='/auth', tags=['authentication'])

# --- endpoints --- 
@router.post('/login')
async def login(req: LoginRequest):
    login_res = await authLogin(key=req.key, password=req.password, device=req.device)
    if not login_res['status']:
        raise HTTPException(status_code=login_res['status_code'], detail=login_res['message'])
    return login_res
    
@router.post('/signup')
async def signup(req: SignupRequest):
    user_info = User(
        username= req.username.lower(),
        email= req.email.lower(),
        password= req.password
    )
    db_response: bool = await authSignup(user_info)
    if db_response:
        login_res = await authLogin(key=req.username.lower(), password=req.password, device=req.device)
        if login_res["status"]: return login_res
    else:
        raise HTTPException(status_code= 400, detail= "signup failed")
    
@router.post("/guest")
def guest():
    return guestLogin()
    
@router.get("/check_username/{username}")
async def checkUsername(username: str):
    availability = await check_username(username=username)
    if availability == -1: HTTPException(status_code=404, detail=f"could not check for the username: {username}")
    return availability