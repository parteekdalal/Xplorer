from pydantic import BaseModel, Field
from typing import Optional, List

class LoginRequest(BaseModel):
    key: str = Field(..., title="username")
    password: str = Field(..., title="password")

class SignupRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: Optional[str] = Field(...)
    password: str = Field(..., min_length=8, max_length=256)