from sqlalchemy import Select, and_, select
from sqlalchemy.orm import Session, joinedload

from app.models import Booking, BookingStatus
from app.schemas import BookingCreate

BLOCKING_STATUSES = (BookingStatus.pending.value, BookingStatus.confirmed.value)


def overlapping_bookings_query(
    payload: BookingCreate,
    exclude_booking_id: int | None = None,
) -> Select[tuple[Booking]]:
    conditions = [
        Booking.item_id == payload.item_id,
        Booking.status.in_(BLOCKING_STATUSES),
        Booking.start_datetime < payload.end_datetime,
        Booking.end_datetime > payload.start_datetime,
    ]
    if exclude_booking_id is not None:
        conditions.append(Booking.id != exclude_booking_id)
    return select(Booking).where(and_(*conditions))


def has_booking_overlap(
    db: Session,
    payload: BookingCreate,
    exclude_booking_id: int | None = None,
) -> bool:
    return db.scalar(overlapping_bookings_query(payload, exclude_booking_id).limit(1)) is not None


def booking_with_details_query() -> Select[tuple[Booking]]:
    return select(Booking).options(joinedload(Booking.item), joinedload(Booking.user))
