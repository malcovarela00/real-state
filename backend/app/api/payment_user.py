"""Validación de usuario asociado a pagos de proyecto (items)."""

import uuid

from fastapi import HTTPException
from sqlmodel import Session

from app.models import User


def validate_payment_user_id(
    *, session: Session, current_user: User, user_id: uuid.UUID
) -> User:
    """Comprueba que el usuario existe y que el caller puede asignar ese pago."""
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not current_user.is_superuser and user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return user
