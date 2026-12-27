from pydantic import BaseModel
from typing import List
from uuid import UUID

# REQUEST
class UserInfoReq(BaseModel):
    token: str

class XploreRequest(BaseModel):
    """
    Schema for a Xplore Request.
    """
    username: str
    request_id: UUID


class XploreCancelRequest(BaseModel):
    username: str
    request_id: UUID
    

# RESPONSE
class UserInfoRes(BaseModel):
    user_id: int
    username: str

    display_name: str
    bio: str
    
    age: int
    gender: str
    
    preferred_gender: str
    interests: List[str]
    languages: List[str]


class WSMessage(BaseModel):
    """
    Schema definition for a Message.
    
    :param content: the message content.
    :type content: str
    
    :param sender: sender's username. `a` (default) means the message is sent by the app.
    :type sender: str
    """
    
    content: str
    sender: str = "a"
    content_type: str = "message"
    
class UpdatePreferencesRequest(BaseModel):
    """
    Schema defination to for a request update xploring preferences of a user's profile.
    """
    interests: List[str] | None = None
    languages: List[str] | None = None
    preferred_gender: str | None = None