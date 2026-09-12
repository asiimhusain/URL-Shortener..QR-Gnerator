import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.routes.api import router as api_router
from app.routes.pages import router as pages_router

app = FastAPI(
    title="TinyURL SaaS Platform",
    description="Enterprise-grade URL shortener, unshortener, and QR code generator platform",
    version="2.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static directory
root_dir = os.path.dirname(os.path.dirname(__file__))
static_dir = os.path.join(root_dir, "static")

if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Include API and Page routes
app.include_router(api_router)
app.include_router(pages_router)
