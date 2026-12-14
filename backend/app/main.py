from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.core.seed import seed_database
from app.api.endpoints import (
    auth, chatbot, notices, opportunities, campus, grievances, academic, admin
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables and seed initial records
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Intelligent AI-Powered College Student Assistant with RAG, Notice Analysis, Grievance Management and Campus Services.",
    lifespan=lifespan
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(chatbot.router, prefix=f"{settings.API_V1_STR}/chat", tags=["AI Chatbot"])
app.include_router(notices.router, prefix=f"{settings.API_V1_STR}/notices", tags=["Smart Notice Analyzer"])
app.include_router(opportunities.router, prefix=f"{settings.API_V1_STR}/opportunities", tags=["Opportunity Finder"])
app.include_router(campus.router, prefix=f"{settings.API_V1_STR}/campus", tags=["Campus Services Directory"])
app.include_router(grievances.router, prefix=f"{settings.API_V1_STR}/grievances", tags=["Grievance Assistant"])
app.include_router(academic.router, prefix=f"{settings.API_V1_STR}/academic", tags=["Academic Assistant"])
app.include_router(admin.router, prefix=f"{settings.API_V1_STR}/admin", tags=["Admin Operations"])

@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "database": "connected"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
