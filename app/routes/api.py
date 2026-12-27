from fastapi import APIRouter, Request, HTTPException, status
from app.models.link import ShortenRequest, ShortenResponse, UnshortenRequest, UnshortenResponse
from app.services.url_service import create_short_link, normalize_url, resolve_short_url

router = APIRouter(prefix="/api", tags=["API"])

@router.post("/shorten", response_model=ShortenResponse)
async def shorten_url(payload: ShortenRequest, request: Request):
    if not payload.originalUrl or not payload.originalUrl.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Original URL is required")
        
    try:
        base_url = str(request.base_url)
        short_id, full_short_url = create_short_link(payload.originalUrl, base_url)
        return ShortenResponse(shortUrl=full_short_url, shortId=short_id)
    except ValueError as err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(err))
    except Exception as err:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Server error processing request")

@router.post("/unshorten", response_model=UnshortenResponse)
async def unshorten_url(payload: UnshortenRequest):
    if not payload.shortUrl or not payload.shortUrl.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Short URL is required")
        
    try:
        short_url = normalize_url(payload.shortUrl)
        original_url = resolve_short_url(short_url)
        if not original_url:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Short link not found")
        return UnshortenResponse(originalUrl=original_url)
    except HTTPException:
        raise
    except ValueError as err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(err))
    except Exception as err:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Server error processing request")
