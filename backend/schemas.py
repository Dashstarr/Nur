from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: Optional[str] = None

class UserCreate(UserBase):
    pass

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

class RoomBase(BaseModel):
    name: str

class RoomCreate(RoomBase):
    created_by: int

class RoomJoin(BaseModel):
    join_code: str
    user_id: int

class Room(RoomBase):
    id: int
    join_code: str
    created_by: int
    meeting_link: Optional[str] = None
    class Config:
        from_attributes = True

class RoomMemberBase(BaseModel):
    user_id: int
    room_id: int

class RoomMember(RoomMemberBase):
    id: int
    class Config:
        from_attributes = True

class CommentBase(BaseModel):
    content: str
    user_id: int

class CommentCreate(CommentBase):
    pass

class Comment(CommentBase):
    id: int
    post_id: int
    timestamp: datetime
    
    class Config:
        from_attributes = True

class ResourceBase(BaseModel):
    filename: str
    file_url: str

class ResourceCreate(ResourceBase):
    pass

class Resource(ResourceBase):
    id: int
    room_id: int
    
    class Config:
        from_attributes = True

class PostBase(BaseModel):
    content: str
    user_id: int

class PostCreate(PostBase):
    pass

class Post(PostBase):
    id: int
    room_id: int
    timestamp: datetime
    upvotes: int
    comments: List[Comment] = []
    
    class Config:
        from_attributes = True
