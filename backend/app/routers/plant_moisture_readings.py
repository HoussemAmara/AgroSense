
from datetime import datetime

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import select

from app.deps import CurrentUser, DbSession
from app.models import Garden, Plant, PlantMoistureReading
from app.schemas import (
    PlantMoistureReadingCreate,
    PlantMoistureReadingRead,
)

router = APIRouter(
    prefix="/plant-moisture-readings",
    tags=["plant-moisture-readings"],
)


def get_owned_plant(
    db: DbSession,
    user: CurrentUser,
    plant_id: int,
) -> Plant:
    plant = db.scalar(
        select(Plant)
        .join(Garden)
        .where(
            Plant.id == plant_id,
            Garden.user_id == user.id,
        )
    )

    if plant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plant not found",
        )

    return plant


@router.post(
    "",
    response_model=PlantMoistureReadingRead,
    status_code=status.HTTP_201_CREATED,
)
def create_reading(
    data: PlantMoistureReadingCreate,
    db: DbSession,
    user: CurrentUser,
):
    get_owned_plant(db, user, data.plant_id)

    reading = PlantMoistureReading(**data.model_dump())

    db.add(reading)
    db.commit()
    db.refresh(reading)

    return reading


@router.get(
    "",
    response_model=list[PlantMoistureReadingRead],
)
def list_readings(
    plant_id: int,
    db: DbSession,
    user: CurrentUser,
    start: datetime | None = None,
    end: datetime | None = None,
    limit: int = Query(default=500, ge=1, le=1000),
):
    get_owned_plant(db, user, plant_id)

    stmt = select(PlantMoistureReading).where(
        PlantMoistureReading.plant_id == plant_id
    )

    if start is not None:
        stmt = stmt.where(
            PlantMoistureReading.recorded_at >= start
        )

    if end is not None:
        stmt = stmt.where(
            PlantMoistureReading.recorded_at <= end
        )

    stmt = (
        stmt.order_by(PlantMoistureReading.recorded_at.asc())
        .limit(limit)
    )

    return db.scalars(stmt).all()
