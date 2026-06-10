from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.deps import AdminUser, DbSession
from app.models import Booking, BookingStatus, Item
from app.schemas import BookingRead, BookingStatusUpdate, ItemCreate, ItemRead, ItemUpdate
from app.services.bookings import booking_with_details_query

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post("/items", response_model=ItemRead, status_code=status.HTTP_201_CREATED)
def create_item(payload: ItemCreate, db: DbSession, _: AdminUser) -> Item:
    item = Item(**payload.model_dump(mode="json"))
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/items/{item_id}", response_model=ItemRead)
def update_item(item_id: int, payload: ItemUpdate, db: DbSession, _: AdminUser) -> Item:
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")

    update_data = payload.model_dump(exclude_unset=True, mode="json")
    for field, value in update_data.items():
        setattr(item, field, value)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/items/{item_id}", response_model=ItemRead)
def delete_item(item_id: int, db: DbSession, _: AdminUser) -> Item:
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    item.is_active = False
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/bookings", response_model=list[BookingRead])
def list_bookings(db: DbSession, _: AdminUser) -> list[Booking]:
    return list(db.scalars(booking_with_details_query().order_by(Booking.created_at.desc())))


@router.patch("/bookings/{booking_id}", response_model=BookingRead)
def update_booking_status(
    booking_id: int,
    payload: BookingStatusUpdate,
    db: DbSession,
    _: AdminUser,
) -> Booking:
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    booking.status = payload.status.value
    if payload.status == BookingStatus.confirmed:
        _cancel_competing_pending_bookings(db, booking)
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def _cancel_competing_pending_bookings(db: DbSession, confirmed_booking: Booking) -> None:
    competing = db.scalars(
        select(Booking).where(
            Booking.id != confirmed_booking.id,
            Booking.item_id == confirmed_booking.item_id,
            Booking.status == BookingStatus.pending.value,
            Booking.start_datetime < confirmed_booking.end_datetime,
            Booking.end_datetime > confirmed_booking.start_datetime,
        )
    )
    for booking in competing:
        booking.status = BookingStatus.cancelled.value
        db.add(booking)
