from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
    field_validator,
    model_validator,
)

from app.models import BookingStatus, UserRole


class UserBase(BaseModel):
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


class UserLogin(UserBase):
    password: str = Field(min_length=1, max_length=128)


class UserRead(UserBase):
    id: int
    role: UserRole
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class ItemBase(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    description: str = Field(min_length=10, max_length=5000)
    image_url: HttpUrl
    is_active: bool = True


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, min_length=10, max_length=5000)
    image_url: HttpUrl | None = None
    is_active: bool | None = None


class ItemRead(ItemBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BookingCreate(BaseModel):
    item_id: int = Field(gt=0)
    start_datetime: datetime
    end_datetime: datetime

    @model_validator(mode="after")
    def validate_time_range(self) -> "BookingCreate":
        if self.end_datetime <= self.start_datetime:
            raise ValueError("end_datetime must be later than start_datetime")
        return self


class BookingStatusUpdate(BaseModel):
    status: BookingStatus

    @field_validator("status")
    @classmethod
    def validate_admin_status(cls, value: BookingStatus) -> BookingStatus:
        if value not in {BookingStatus.confirmed, BookingStatus.cancelled, BookingStatus.pending}:
            raise ValueError("Unsupported booking status")
        return value


class BookingRead(BaseModel):
    id: int
    user_id: int
    item_id: int
    start_datetime: datetime
    end_datetime: datetime
    status: BookingStatus
    created_at: datetime
    item: ItemRead | None = None
    user: UserRead | None = None

    model_config = ConfigDict(from_attributes=True)
