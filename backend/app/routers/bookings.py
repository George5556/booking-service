from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.deps import CurrentUser, DbSession
from app.models import Booking, BookingStatus, Item
from app.schemas import BookingCreate, BookingRead
from app.services.bookings import booking_with_details_query, has_booking_overlap

router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.post("", response_model=BookingRead, status_code=status.HTTP_201_CREATED)
def create_booking(payload: BookingCreate, db: DbSession, current_user: CurrentUser) -> Booking:
    item = db.get(Item, payload.item_id)
    if item is None or not item.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    if has_booking_overlap(db, payload):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The selected item is already booked for this time range",
        )

    booking = Booking(
        user_id=current_user.id,
        item_id=payload.item_id,
        start_datetime=payload.start_datetime,
        end_datetime=payload.end_datetime,
        status=BookingStatus.pending.value,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


@router.get("/me", response_model=list[BookingRead])
def my_bookings(db: DbSession, current_user: CurrentUser) -> list[Booking]:
    query = (
        booking_with_details_query()
        .where(Booking.user_id == current_user.id)
        .order_by(Booking.created_at.desc())
    )
    return list(db.scalars(query))


@router.delete("/{booking_id}", response_model=BookingRead)
def cancel_booking(booking_id: int, db: DbSession, current_user: CurrentUser) -> Booking:
    booking = db.scalar(
        select(Booking).where(Booking.id == booking_id, Booking.user_id == current_user.id)
    )
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    booking.status = BookingStatus.cancelled.value
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking
