from fastapi import APIRouter, Request, HTTPException, status
from fastapi.responses import HTMLResponse, RedirectResponse, FileResponse
from fastapi.templating import Jinja2Templates
from app.services.url_service import resolve_short_url
import os

templates_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "templates")
templates = Jinja2Templates(directory=templates_dir)

router = APIRouter(tags=["Pages & Redirection"])

RESERVED_PATHS = {"api", "static", "favicon.ico", "unshort", "qr", "qr_index.html"}

@router.get("/favicon.ico", include_in_schema=False)
async def favicon():
    favicon_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "static", "images", "favicon.png")
    if os.path.exists(favicon_path):
        return FileResponse(favicon_path)
    return RedirectResponse(url="/static/images/favicon.png")

@router.get("/", response_class=HTMLResponse)
async def home_page(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")

@router.get("/unshort", response_class=HTMLResponse)
async def unshort_page(request: Request):
    return templates.TemplateResponse(request=request, name="unshort.html")

@router.get("/qr", response_class=HTMLResponse)
@router.get("/qr_index.html", response_class=HTMLResponse)
async def qr_page(request: Request):
    return templates.TemplateResponse(request=request, name="qr.html")

@router.get("/{short_id}")
async def redirect_short_link(short_id: str, request: Request):
    if short_id in RESERVED_PATHS or short_id.startswith("."):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not Found")

    original_url = resolve_short_url(short_id)
    if original_url:
        return RedirectResponse(url=original_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)

    return templates.TemplateResponse(request=request, name="index.html", context={"error": "Short URL not found"}, status_code=404)

