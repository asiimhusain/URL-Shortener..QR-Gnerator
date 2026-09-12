from pydantic import BaseModel, HttpUrl, Field
from typing import Optional

class ShortenRequest(BaseModel):
    originalUrl: str = Field(..., description="The original destination URL to shorten")

class ShortenResponse(BaseModel):
    shortUrl: str
    shortId: str

class UnshortenRequest(BaseModel):
    shortUrl: str = Field(..., description="The shortened URL or short ID to unshorten")

class UnshortenResponse(BaseModel):
    originalUrl: str
