
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.vehicle import Vehicle

router = APIRouter(
    prefix="/api/analytics",
    tags=["Vehicle Analytics"]
)


@router.get("/summary")
def get_analytics_summary(db: Session = Depends(get_db)):

    # Total detected vehicles
    total_vehicles = (
        db.query(func.count(Vehicle.id)).scalar() or 0
    )

    # Count vehicles by type
    vehicle_counts = (
        db.query(
            Vehicle.vehicle_type,
            func.count(Vehicle.id)
        )
        .group_by(Vehicle.vehicle_type)
        .all()
    )

    # Average detection confidence
    average_confidence = (
        db.query(func.avg(Vehicle.confidence)).scalar()
    )

    # Convert results into a dictionary
    vehicle_distribution = {
        vehicle_type: count
        for vehicle_type, count in vehicle_counts
    }

    return {
        "total_vehicles": total_vehicles,
        "vehicle_distribution": vehicle_distribution,
        "average_confidence": round(
            float(average_confidence), 3
        ) if average_confidence is not None else 0
    }


@router.get("/vehicle-count")
def get_vehicle_count(db: Session = Depends(get_db)):

    counts = (
        db.query(
            Vehicle.vehicle_type,
            func.count(Vehicle.id)
        )
        .group_by(Vehicle.vehicle_type)
        .all()
    )

    return {
        "vehicle_counts": {
            vehicle_type: count
            for vehicle_type, count in counts
        }
    }
