
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_type = Column(String(50), nullable=False)
    vehicle_color = Column(String(50), nullable=True)
    confidence = Column(Float, nullable=True)

    created_at = Column(
        DateTime,
        server_default=func.now()
    )
