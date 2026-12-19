from typing import Literal
from pydantic import BaseModel

class SignupIn(BaseModel):
    company: str
    email: str
    password: str

class LoginIn(BaseModel):
    email: str
    password: str

class ChatIn(BaseModel):
    message: str
    use_memory: bool = True

class StatusIn(BaseModel):
    status: Literal["open", "in_progress", "resolved"]
