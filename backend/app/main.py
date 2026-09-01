import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.api.v1 import api_v1_router
from app.config import settings
from app.database import AsyncSessionLocal, init_db
from app.rocketride.client_bridge import rocketride_bridge
from app.seed.generator import seed_database

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("ad_spend_autopilot")


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Adds hardened security headers to all HTTP responses."""
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        return response


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle manager."""
    logger.info("Initializing database schema...")
    await init_db()

    # Automatically seed default database with 100+ campaigns if fresh
    async with AsyncSessionLocal() as session:
        try:
            seed_res = await seed_database(session)
            logger.info(f"Database seed: {seed_res.get('message')}")
        except Exception as e:
            logger.warning(f"Seed step encountered: {e}")

    # Connect RocketRide DAP Engine
    try:
        await rocketride_bridge.connect()
    except Exception as e:
        logger.info(f"RocketRide background attach: {e}")

    yield

    logger.info("Shutting down Ad Spend Autopilot...")


app = FastAPI(
    title="Ad Spend Autopilot API",
    description=(
        "An AI-powered autonomous performance marketing operations platform that continuously analyzes "
        "advertising performance, recommends and safely executes optimization actions, learns from "
        "historical campaign outcomes, and keeps humans in control of high-risk decisions. Built with RocketRide."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Middleware
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred. This event has been logged for security audit.",
            "path": request.url.path
        }
    )


import os
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse

# Routers
app.include_router(api_v1_router)


# Static Frontend SPA Serving (when dist bundle exists)
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
assets_dir = os.path.join(frontend_dist, "assets")

if os.path.exists(frontend_dist) and os.path.exists(assets_dir):
    app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/")
    async def serve_index():
        return FileResponse(os.path.join(frontend_dist, "index.html"))

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api") or full_path.startswith("docs") or full_path.startswith("openapi.json"):
            return JSONResponse(status_code=404, content={"detail": "Not found"})
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/")
    async def root():
        return {
            "name": "Ad Spend Autopilot",
            "tagline": "AI-Powered Autonomous Performance Marketing Operations Platform",
            "engine": "RocketRide Orchestration Core",
            "version": "1.0.0",
            "execution_mode": settings.AD_EXECUTION_MODE,
            "docs": "/docs",
            "api_v1": "/api/v1",
            "buildathon": "RocketRide Buildathon",
        }
