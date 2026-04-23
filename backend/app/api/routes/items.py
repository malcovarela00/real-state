import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.api.payment_user import validate_payment_user_id
from app.models import (
    Item,
    ItemCreate,
    ItemPublic,
    ItemsPublic,
    ItemUpdate,
    Message,
    PaymentCategory,
    Project,
)

router = APIRouter(prefix="/items", tags=["items"])


def _get_item_for_user_or_404(
    *, session: SessionDep, current_user: CurrentUser, item_id: uuid.UUID
) -> Item:
    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    project = session.get(Project, item.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return item


def _item_list_filters(
    *,
    project_id: uuid.UUID | None,
    category: PaymentCategory | None,
    min_amount: float | None,
    max_amount: float | None,
) -> list[Any]:
    item_filters: list[Any] = []
    if project_id is not None:
        item_filters.append(Item.project_id == project_id)
    if category is not None:
        item_filters.append(Item.category == category)
    if min_amount is not None:
        item_filters.append(Item.amount >= min_amount)
    if max_amount is not None:
        item_filters.append(Item.amount <= max_amount)
    return item_filters


@router.get("/", response_model=ItemsPublic)
def read_items(
    session: SessionDep,
    current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    project_id: uuid.UUID | None = None,
    category: PaymentCategory | None = None,
    min_amount: float | None = Query(default=None, ge=0),
    max_amount: float | None = Query(default=None, ge=0),
) -> Any:
    """
    Retrieve items.
    """

    if min_amount is not None and max_amount is not None and min_amount > max_amount:
        raise HTTPException(
            status_code=422,
            detail="min_amount must be less than or equal to max_amount",
        )

    item_filters = _item_list_filters(
        project_id=project_id,
        category=category,
        min_amount=min_amount,
        max_amount=max_amount,
    )

    if current_user.is_superuser:
        count_statement = select(func.count()).select_from(Item)
        if item_filters:
            count_statement = count_statement.where(*item_filters)
        count = session.exec(count_statement).one()
        statement = select(Item).order_by(col(Item.created_at).desc())
        if item_filters:
            statement = statement.where(*item_filters)
        statement = statement.offset(skip).limit(limit)
        items = session.exec(statement).all()
    else:
        count_statement = (
            select(func.count())
            .select_from(Item)
            .join(Project, Item.project_id == Project.id)
            .where(Project.owner_id == current_user.id, *item_filters)
        )
        count = session.exec(count_statement).one()
        statement = (
            select(Item)
            .join(Project, Item.project_id == Project.id)
            .where(Project.owner_id == current_user.id, *item_filters)
            .order_by(col(Item.created_at).desc())
            .offset(skip)
            .limit(limit)
        )
        items = session.exec(statement).all()

    items_public = [ItemPublic.model_validate(item) for item in items]
    return ItemsPublic(data=items_public, count=count)


@router.get("/{id}", response_model=ItemPublic)
def read_item(session: SessionDep, current_user: CurrentUser, id: uuid.UUID) -> Any:
    """
    Get item by ID.
    """
    return _get_item_for_user_or_404(session=session, current_user=current_user, item_id=id)


@router.post("/", response_model=ItemPublic)
def create_item(
    *, session: SessionDep, current_user: CurrentUser, item_in: ItemCreate
) -> Any:
    """
    Create new item.
    """
    project = session.get(Project, item_in.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    validate_payment_user_id(
        session=session, current_user=current_user, user_id=item_in.user_id
    )
    item = Item.model_validate(item_in)
    session.add(item)
    session.commit()
    session.refresh(item)
    return item


@router.put("/{id}", response_model=ItemPublic)
def update_item(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    item_in: ItemUpdate,
) -> Any:
    """
    Update an item.
    """
    item = _get_item_for_user_or_404(session=session, current_user=current_user, item_id=id)
    update_dict = item_in.model_dump(exclude_unset=True)
    if "user_id" in update_dict and update_dict["user_id"] is not None:
        validate_payment_user_id(
            session=session,
            current_user=current_user,
            user_id=update_dict["user_id"],
        )
    if "project_id" in update_dict:
        target_project = session.get(Project, update_dict["project_id"])
        if not target_project:
            raise HTTPException(status_code=404, detail="Project not found")
        if not current_user.is_superuser and target_project.owner_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    item.sqlmodel_update(update_dict)
    session.add(item)
    session.commit()
    session.refresh(item)
    return item


@router.delete("/{id}")
def delete_item(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete an item.
    """
    item = _get_item_for_user_or_404(session=session, current_user=current_user, item_id=id)
    session.delete(item)
    session.commit()
    return Message(message="Item deleted successfully")
