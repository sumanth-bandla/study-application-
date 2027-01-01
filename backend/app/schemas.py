from pydantic import BaseModel, Field


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=200)


class LoginIn(BaseModel):
    email: str
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class ChatIn(BaseModel):
    messages: list[dict] = Field(default_factory=list)
    system: str | None = None


class CodeRunIn(BaseModel):
    language: str
    code: str
    stdin: str | None = None
