from pydantic import BaseModel

class TokenOut(BaseModel):
    token: str
    company: str

class UserOut(BaseModel):
    id: int
    email: str
    company_id: int
