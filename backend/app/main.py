
from fastapi import FastAPI
from sqlalchemy import text

from app.core.database import engine
from app.api.vehicles import router as vehicle_router

from app.api.analytics import router as analytics_router

from fastapi.middleware.cors import CORSMiddleware
from app.api.detection_history import router as history_router
from app.api.video_upload import router as video_upload_router



# Create FastAPI application
app = FastAPI(
    title="Vehicle Analytics System",
    description="Real-Time Vehicle Detection and Analytics API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(vehicle_router)
app.include_router(analytics_router)
app.include_router(history_router)
app.include_router(video_upload_router)



@app.get("/")
def home():
    return {
        "message": "Vehicle Analytics System Backend",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.get("/api/database-test")
def database_test():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "database": "connected",
            "status": "success"
        }

    except Exception as error:
        return {
            "database": "disconnected",
            "error": str(error)
        }
