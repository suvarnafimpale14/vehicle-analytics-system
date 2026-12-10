
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional


class VehicleCreate(BaseModel):
    vehicle_type: str = Field(min_length=2, max_length=50)
    vehicle_color: Optional[str] = Field(default=None, max_length=50)
    confidence: Optional[float] = Field(default=None, ge=0, le=1)


class VehicleUpdate(BaseModel):
    vehicle_type: Optional[str] = Field(default=None, min_length=2, max_length=50)
    vehicle_color: Optional[str] = Field(default=None, max_length=50)
    confidence: Optional[float] = Field(default=None, ge=0, le=1)


class VehicleResponse(BaseModel):
    id: int
    vehicle_type: str
    vehicle_color: Optional[str]
    confidence: Optional[float]
    created_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
