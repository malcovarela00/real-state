from sqlmodel import Session

from app import crud
from app.models import Item, ItemCreate
from tests.utils.project import create_random_project
from tests.utils.utils import random_lower_string


def create_random_item(db: Session) -> Item:
    project = create_random_project(db)
    item_in = ItemCreate(
        concept=random_lower_string(),
        amount=500,
        category="materials",
        notes=random_lower_string(),
        project_id=project.id,
        user_id=project.owner_id,
    )
    return crud.create_item(session=db, item_in=item_in)
