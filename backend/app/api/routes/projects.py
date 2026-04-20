import uuid
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.api.payment_user import validate_payment_user_id
from app.models import (
    Item,
    Message,
    PaymentCategoryTotal,
    Project,
    ProjectCreate,
    ProjectFinancialSummary,
    ProjectPaymentCreate,
    ProjectPaymentPublic,
    ProjectPaymentsPublic,
    ProjectPaymentUpdate,
    ProjectPublic,
    ProjectsPublic,
    ProjectStatus,
    ProjectUpdate,
    User,
)

router = APIRouter(prefix="/projects", tags=["projects"])


def _project_payment_to_public(*, session: SessionDep, payment: Item) -> ProjectPaymentPublic:
    payee = session.get(User, payment.user_id)
    return ProjectPaymentPublic.model_validate(
        payment,
        update={"user_email": str(payee.email) if payee else None},
    )


def _get_project_for_user_or_404(
    *, session: SessionDep, current_user: CurrentUser, project_id: uuid.UUID
) -> Project:
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if not current_user.is_superuser and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return project


@router.get("/dashboard/financial-summary", response_model=ProjectFinancialSummary)
def get_financial_summary(session: SessionDep, current_user: CurrentUser) -> Any:
    projects_statement = select(Project)
    if not current_user.is_superuser:
        projects_statement = projects_statement.where(Project.owner_id == current_user.id)
    projects = session.exec(projects_statement).all()

    project_count = len(projects)
    sold_project_count = sum(
        1 for project in projects if project.status == ProjectStatus.SOLD
    )
    total_purchase_price = sum(project.purchase_price for project in projects)
    total_expected_sale_price = sum(
        project.expected_sale_price or 0 for project in projects
    )
    total_actual_sale_price = sum(project.actual_sale_price or 0 for project in projects)

    project_ids = [project.id for project in projects]
    payments: list[Item] = []
    if project_ids:
        payments_statement = select(Item).where(Item.project_id.in_(project_ids))
        payments = session.exec(payments_statement).all()

    total_payments = sum(payment.amount for payment in payments)
    payments_by_category_dict: dict[str, float] = {}
    for payment in payments:
        category = payment.category
        payments_by_category_dict[category] = (
            payments_by_category_dict.get(category, 0) + payment.amount
        )
    payments_by_category = [
        PaymentCategoryTotal(category=category, total_amount=total_amount)
        for category, total_amount in sorted(
            payments_by_category_dict.items(), key=lambda item: item[1], reverse=True
        )
    ]

    total_invested = total_purchase_price + total_payments
    estimated_profit = total_expected_sale_price - total_invested
    real_profit = total_actual_sale_price - total_invested
    estimated_roi_percent = (
        (estimated_profit / total_invested) * 100 if total_invested > 0 else None
    )
    real_roi_percent = (real_profit / total_invested) * 100 if total_invested > 0 else None

    return ProjectFinancialSummary(
        project_count=project_count,
        sold_project_count=sold_project_count,
        total_purchase_price=total_purchase_price,
        total_expected_sale_price=total_expected_sale_price,
        total_actual_sale_price=total_actual_sale_price,
        total_payments=total_payments,
        estimated_profit=estimated_profit,
        real_profit=real_profit,
        estimated_roi_percent=estimated_roi_percent,
        real_roi_percent=real_roi_percent,
        payments_by_category=payments_by_category,
    )


@router.get("/", response_model=ProjectsPublic)
def read_projects(
    session: SessionDep, current_user: CurrentUser, skip: int = 0, limit: int = 100
) -> Any:
    if current_user.is_superuser:
        count_statement = select(func.count()).select_from(Project)
        count = session.exec(count_statement).one()
        statement = (
            select(Project).order_by(col(Project.created_at).desc()).offset(skip).limit(limit)
        )
        projects = session.exec(statement).all()
    else:
        count_statement = (
            select(func.count())
            .select_from(Project)
            .where(Project.owner_id == current_user.id)
        )
        count = session.exec(count_statement).one()
        statement = (
            select(Project)
            .where(Project.owner_id == current_user.id)
            .order_by(col(Project.created_at).desc())
            .offset(skip)
            .limit(limit)
        )
        projects = session.exec(statement).all()

    projects_public = [ProjectPublic.model_validate(project) for project in projects]
    return ProjectsPublic(data=projects_public, count=count)


@router.get("/{id}", response_model=ProjectPublic)
def read_project(session: SessionDep, current_user: CurrentUser, id: uuid.UUID) -> Any:
    return _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=id
    )


@router.post("/", response_model=ProjectPublic)
def create_project(
    *, session: SessionDep, current_user: CurrentUser, project_in: ProjectCreate
) -> Any:
    project = Project.model_validate(project_in, update={"owner_id": current_user.id})
    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@router.put("/{id}", response_model=ProjectPublic)
def update_project(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    project_in: ProjectUpdate,
) -> Any:
    project = _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=id
    )
    update_dict = project_in.model_dump(exclude_unset=True)
    project.sqlmodel_update(update_dict)
    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@router.delete("/{id}")
def delete_project(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    project = _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=id
    )
    session.delete(project)
    session.commit()
    return Message(message="Project deleted successfully")


@router.get("/{project_id}/payments", response_model=ProjectPaymentsPublic)
def read_project_payments(
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    skip: int = 0,
    limit: int = 100,
) -> Any:
    _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=project_id
    )
    count_statement = (
        select(func.count())
        .select_from(Item)
        .where(Item.project_id == project_id)
    )
    count = session.exec(count_statement).one()
    statement = (
        select(Item)
        .where(Item.project_id == project_id)
        .order_by(col(Item.payment_date).desc())
        .offset(skip)
        .limit(limit)
    )
    payments = session.exec(statement).all()
    payments_public = [
        _project_payment_to_public(session=session, payment=payment) for payment in payments
    ]
    return ProjectPaymentsPublic(data=payments_public, count=count)


@router.get("/{project_id}/payments/{payment_id}", response_model=ProjectPaymentPublic)
def read_project_payment(
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    payment_id: uuid.UUID,
) -> Any:
    _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=project_id
    )
    statement = select(Item).where(
        Item.id == payment_id,
        Item.project_id == project_id,
    )
    payment = session.exec(statement).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Project payment not found")
    return _project_payment_to_public(session=session, payment=payment)


@router.post("/{project_id}/payments", response_model=ProjectPaymentPublic)
def create_project_payment(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    payment_in: ProjectPaymentCreate,
) -> Any:
    _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=project_id
    )
    validate_payment_user_id(
        session=session, current_user=current_user, user_id=payment_in.user_id
    )
    payment = Item.model_validate(payment_in, update={"project_id": project_id})
    session.add(payment)
    session.commit()
    session.refresh(payment)
    return _project_payment_to_public(session=session, payment=payment)


@router.put("/{project_id}/payments/{payment_id}", response_model=ProjectPaymentPublic)
def update_project_payment(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    payment_id: uuid.UUID,
    payment_in: ProjectPaymentUpdate,
) -> Any:
    _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=project_id
    )
    statement = select(Item).where(
        Item.id == payment_id,
        Item.project_id == project_id,
    )
    payment = session.exec(statement).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Project payment not found")
    update_dict = payment_in.model_dump(exclude_unset=True)
    if "user_id" in update_dict and update_dict["user_id"] is not None:
        validate_payment_user_id(
            session=session,
            current_user=current_user,
            user_id=update_dict["user_id"],
        )
    payment.sqlmodel_update(update_dict)
    session.add(payment)
    session.commit()
    session.refresh(payment)
    return _project_payment_to_public(session=session, payment=payment)


@router.delete("/{project_id}/payments/{payment_id}")
def delete_project_payment(
    session: SessionDep,
    current_user: CurrentUser,
    project_id: uuid.UUID,
    payment_id: uuid.UUID,
) -> Message:
    _get_project_for_user_or_404(
        session=session, current_user=current_user, project_id=project_id
    )
    statement = select(Item).where(
        Item.id == payment_id,
        Item.project_id == project_id,
    )
    payment = session.exec(statement).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Project payment not found")
    session.delete(payment)
    session.commit()
    return Message(message="Project payment deleted successfully")
