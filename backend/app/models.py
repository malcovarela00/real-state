import uuid
from datetime import datetime, timezone
from enum import Enum

from pydantic import EmailStr
from sqlalchemy import Column as SAColumn
from sqlalchemy import DateTime
from sqlalchemy import Enum as SAEnum
from sqlmodel import Field, Relationship, SQLModel


def _sql_enum_str_column(enum_cls: type[Enum]) -> SAColumn:
    """Persist str Enum values (e.g. 'travel'), not member names ('TRAVEL')."""
    return SAColumn(
        SAEnum(
            enum_cls,
            native_enum=False,
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
    )


def get_datetime_utc() -> datetime:
    return datetime.now(timezone.utc)


# Shared properties
class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


class UserRegister(SQLModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=128)
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on update, all are optional
class UserUpdate(UserBase):
    email: EmailStr | None = Field(default=None, max_length=255)  # type: ignore[assignment]
    password: str | None = Field(default=None, min_length=8, max_length=128)


class UserUpdateMe(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: EmailStr | None = Field(default=None, max_length=255)


class UpdatePassword(SQLModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


# Database model, database table inferred from class name
class User(UserBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    hashed_password: str
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    projects: list["Project"] = Relationship(
        back_populates="owner", cascade_delete=True
    )
    attributed_payments: list["Item"] = Relationship(
        back_populates="payee_user", cascade_delete=True
    )


# Properties to return via API, id is always required
class UserPublic(UserBase):
    id: uuid.UUID
    created_at: datetime | None = None


class UsersPublic(SQLModel):
    data: list[UserPublic]
    count: int


class ProjectStatus(str, Enum):
    DRAFT = "draft"
    IN_RENOVATION = "in_renovation"
    READY_TO_SELL = "ready_to_sell"
    SOLD = "sold"
    CANCELLED = "cancelled"


class PaymentCategory(str, Enum):
    COMMISSION = "commission"
    CLIENT_MEETING = "client_meeting"
    TRAVEL = "travel"
    RENOVATION = "renovation"
    MATERIALS = "materials"
    OTHER = "other"


class ProjectBase(SQLModel):
    name: str = Field(min_length=1, max_length=255)
    address: str | None = Field(default=None, max_length=255)
    purchase_price: float = Field(ge=0)
    expected_sale_price: float | None = Field(default=None, ge=0)
    actual_sale_price: float | None = Field(default=None, ge=0)
    status: ProjectStatus = Field(
        default=ProjectStatus.DRAFT,
        sa_column=_sql_enum_str_column(ProjectStatus),
    )
    notes: str | None = Field(default=None, max_length=1000)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    name: str | None = Field(default=None, min_length=1, max_length=255)  # type: ignore[assignment]
    purchase_price: float | None = Field(default=None, ge=0)
    status: ProjectStatus | None = None


class Project(ProjectBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    owner_id: uuid.UUID = Field(  # noqa: A003
        foreign_key="user.id", nullable=False, ondelete="CASCADE"
    )
    owner: User | None = Relationship(back_populates="projects")
    payments: list["Item"] = Relationship(back_populates="project", cascade_delete=True)


class ProjectPublic(ProjectBase):
    id: uuid.UUID
    owner_id: uuid.UUID
    created_at: datetime | None = None


class ProjectsPublic(SQLModel):
    data: list[ProjectPublic]
    count: int


# Shared properties
class ItemBase(SQLModel):
    concept: str = Field(min_length=1, max_length=255)
    amount: float = Field(ge=0)
    category: PaymentCategory = Field(
        default=PaymentCategory.OTHER,
        sa_column=_sql_enum_str_column(PaymentCategory),
    )
    payment_date: datetime = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    notes: str | None = Field(default=None, max_length=1000)
    project_id: uuid.UUID = Field(foreign_key="project.id", nullable=False, ondelete="CASCADE")
    user_id: uuid.UUID = Field(foreign_key="user.id", nullable=False, ondelete="CASCADE")


class ItemCreate(ItemBase):
    pass


class ItemUpdate(SQLModel):
    concept: str | None = Field(default=None, min_length=1, max_length=255)
    amount: float | None = Field(default=None, ge=0)
    category: PaymentCategory | None = None
    payment_date: datetime | None = Field(
        default=None,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    notes: str | None = Field(default=None, max_length=1000)
    project_id: uuid.UUID | None = None
    user_id: uuid.UUID | None = None


class Item(ItemBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    created_at: datetime | None = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    project: Project | None = Relationship(back_populates="payments")
    payee_user: User | None = Relationship(back_populates="attributed_payments")


class ItemPublic(ItemBase):
    id: uuid.UUID
    created_at: datetime | None = None


class ItemsPublic(SQLModel):
    data: list[ItemPublic]
    count: int


class ProjectPaymentBase(SQLModel):
    concept: str = Field(min_length=1, max_length=255)
    amount: float = Field(ge=0)
    category: PaymentCategory = Field(
        default=PaymentCategory.OTHER,
        sa_column=_sql_enum_str_column(PaymentCategory),
    )
    payment_date: datetime = Field(
        default_factory=get_datetime_utc,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    notes: str | None = Field(default=None, max_length=1000)
    user_id: uuid.UUID


class ProjectPaymentCreate(ProjectPaymentBase):
    pass


class ProjectPaymentUpdate(SQLModel):
    concept: str | None = Field(default=None, min_length=1, max_length=255)  # type: ignore[assignment]
    amount: float | None = Field(default=None, ge=0)
    category: PaymentCategory | None = None
    payment_date: datetime | None = Field(
        default=None,
        sa_type=DateTime(timezone=True),  # type: ignore
    )
    notes: str | None = Field(default=None, max_length=1000)
    user_id: uuid.UUID | None = None


class ProjectPaymentPublic(ProjectPaymentBase):
    id: uuid.UUID
    project_id: uuid.UUID
    created_at: datetime | None = None
    user_email: str | None = None


class ProjectPaymentsPublic(SQLModel):
    data: list[ProjectPaymentPublic]
    count: int


class PaymentCategoryTotal(SQLModel):
    category: PaymentCategory
    total_amount: float


class ProjectFinancialSummary(SQLModel):
    project_count: int
    sold_project_count: int
    total_purchase_price: float
    total_expected_sale_price: float
    total_actual_sale_price: float
    total_payments: float
    estimated_profit: float
    real_profit: float
    estimated_roi_percent: float | None = None
    real_roi_percent: float | None = None
    payments_by_category: list[PaymentCategoryTotal]


# Generic message
class Message(SQLModel):
    message: str


# JSON payload containing access token
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


# Contents of JWT token
class TokenPayload(SQLModel):
    sub: uuid.UUID | None = None


class NewPassword(SQLModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)
