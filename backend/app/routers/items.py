from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.deps import DbSession
from app.models import Item
from app.schemas import ItemRead

router = APIRouter(prefix="/items", tags=["Items"])


@router.get("", response_model=list[ItemRead])
def list_items(db: DbSession) -> list[Item]:
    query = select(Item).where(Item.is_active.is_(True)).order_by(Item.created_at.desc())
    return list(db.scalars(query))


@router.get("/{item_id}", response_model=ItemRead)
def get_item(item_id: int, db: DbSession) -> Item:
    item = _get_active_item_or_404(db, item_id)
    return item


def _get_active_item_or_404(db: Session, item_id: int) -> Item:
    item = db.get(Item, item_id)
    if item is None or not item.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    return item
