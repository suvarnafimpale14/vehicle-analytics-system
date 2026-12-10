
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.vehicle import Vehicle

router = APIRouter(
    prefix="/api/history",
    tags=["Detection History"]
)

@router.get("/")
def get_detection_history(
    vehicle_type: str = None,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    query = db.query(Vehicle)

    if vehicle_type:
        query = query.filter(
            Vehicle.vehicle_type.ilike(vehicle_type)
        )

    records = (
        query.order_by(Vehicle.created_at.desc())
        .limit(min(max(limit, 1), 500))
        .all()
    )

    return [
        {
            "id": record.id,
            "vehicle_type": record.vehicle_type,
            "confidence": record.confidence,
            "created_at": record.created_at
        }
        for record in records
    ]