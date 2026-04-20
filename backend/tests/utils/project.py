from sqlmodel import Session

from app import crud
from app.models import (
    Item,
    PaymentCategory,
    Project,
    ProjectCreate,
    ProjectPaymentCreate,
)
from tests.utils.user import create_random_user
from tests.utils.utils import random_lower_string


def create_random_project(db: Session) -> Project:
    user = create_random_user(db)
    owner_id = user.id
    assert owner_id is not None
    project_in = ProjectCreate(
        name=random_lower_string(),
        address="Calle Falsa 123",
        purchase_price=100000,
        expected_sale_price=150000,
    )
    return crud.create_project(session=db, project_in=project_in, owner_id=owner_id)


def create_random_project_payment(db: Session, project: Project | None = None) -> Item:
    db_project = project or create_random_project(db)
    payment_in = ProjectPaymentCreate(
        concept=random_lower_string(),
        amount=500,
        category=PaymentCategory.MATERIALS,
        user_id=db_project.owner_id,
    )
    return crud.create_project_payment(
        session=db, payment_in=payment_in, project_id=db_project.id
    )
