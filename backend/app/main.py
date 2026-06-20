from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager
from loguru import logger
import sys

from app.core.config import settings
from app.db.database import init_db
from app.api.routes import auth, assessments, resumes, roadmaps, chat, ai_tools, admin

# Configure logging
logger.remove()
logger.add(sys.stdout, format="{time:YYYY-MM-DD HH:mm:ss} | {level} | {message}", level="INFO")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting CareerPilot API...")
    init_db()
    logger.info("CareerPilot API ready")
    yield
    logger.info("Shutting down CareerPilot API")


app = FastAPI(
    title="CareerPilot AI API",
    description="AI-powered career advisor platform",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router, prefix="/api")
app.include_router(assessments.router, prefix="/api")
app.include_router(resumes.router, prefix="/api")
app.include_router(roadmaps.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(ai_tools.router, prefix="/api")
app.include_router(admin.router, prefix="/api")


@app.get("/")
def root():
    return {"message": "CareerPilot AI API", "version": "1.0.0", "status": "running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
