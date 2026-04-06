from fastapi import APIRouter

from app.api.routers import ai, auth, health, resumes

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(resumes.router, prefix="/resumes", tags=["resumes"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
