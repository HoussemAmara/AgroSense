from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import SensorReading
from app.schemas import SensorReadingCreate, SensorReadingRead

router = APIRouter(
    prefix="/sensor-readings",
    tags=["Sensor Readings"]
)


@router.post(
    "",
    response_model=SensorReadingRead,
    status_code=status.HTTP_201_CREATED
)
def create_sensor_reading(
    reading: SensorReadingCreate,
    db: Session = Depends(get_db)
):
    db_reading = SensorReading(**reading.model_dump())

    db.add(db_reading)
    db.commit()
    db.refresh(db_reading)

    return db_reading