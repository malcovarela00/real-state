import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from app.models import PaymentCategory
from tests.utils.project import create_random_project, create_random_project_payment


def test_create_project(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "name": "Proyecto Palermo",
        "address": "Avenida Siempre Viva 742",
        "purchase_price": 120000,
        "expected_sale_price": 170000,
        "status": "in_renovation",
        "notes": "Reforma integral de cocina y banos",
    }
    response = client.post(
        f"{settings.API_V1_STR}/projects/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["name"] == data["name"]
    assert content["purchase_price"] == data["purchase_price"]
    assert content["status"] == data["status"]
    assert "id" in content
    assert "owner_id" in content


def test_read_project(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    response = client.get(
        f"{settings.API_V1_STR}/projects/{project.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(project.id)
    assert content["owner_id"] == str(project.owner_id)


def test_read_project_not_enough_permissions(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    response = client.get(
        f"{settings.API_V1_STR}/projects/{project.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 403
    assert response.json()["detail"] == "Not enough permissions"


def test_update_and_delete_project(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    update_payload = {"status": "sold", "actual_sale_price": 190000}
    update_response = client.put(
        f"{settings.API_V1_STR}/projects/{project.id}",
        headers=superuser_token_headers,
        json=update_payload,
    )
    assert update_response.status_code == 200
    updated = update_response.json()
    assert updated["status"] == "sold"
    assert updated["actual_sale_price"] == 190000

    delete_response = client.delete(
        f"{settings.API_V1_STR}/projects/{project.id}",
        headers=superuser_token_headers,
    )
    assert delete_response.status_code == 200
    assert delete_response.json()["message"] == "Project deleted successfully"


def test_create_and_read_project_payment(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    payload = {
        "concept": "Comision inmobiliaria",
        "amount": 1000,
        "category": PaymentCategory.COMMISSION,
        "notes": "Pago inicial",
        "user_id": str(project.owner_id),
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/projects/{project.id}/payments",
        headers=superuser_token_headers,
        json=payload,
    )
    assert create_response.status_code == 200
    created = create_response.json()
    assert created["project_id"] == str(project.id)
    assert created["category"] == PaymentCategory.COMMISSION
    assert created["user_id"] == str(project.owner_id)

    read_response = client.get(
        f"{settings.API_V1_STR}/projects/{project.id}/payments/{created['id']}",
        headers=superuser_token_headers,
    )
    assert read_response.status_code == 200
    read_content = read_response.json()
    assert read_content["id"] == created["id"]


def test_update_and_delete_project_payment(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    payment = create_random_project_payment(db, project)

    update_payload = {
        "concept": "Materiales de cocina",
        "amount": 2500,
        "category": "materials",
    }
    update_response = client.put(
        f"{settings.API_V1_STR}/projects/{project.id}/payments/{payment.id}",
        headers=superuser_token_headers,
        json=update_payload,
    )
    assert update_response.status_code == 200
    updated = update_response.json()
    assert updated["concept"] == update_payload["concept"]
    assert updated["amount"] == update_payload["amount"]

    delete_response = client.delete(
        f"{settings.API_V1_STR}/projects/{project.id}/payments/{payment.id}",
        headers=superuser_token_headers,
    )
    assert delete_response.status_code == 200
    assert (
        delete_response.json()["message"] == "Project payment deleted successfully"
    )


def test_project_payment_not_found(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    response = client.get(
        f"{settings.API_V1_STR}/projects/{project.id}/payments/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Project payment not found"


def test_get_financial_summary(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    create_random_project_payment(db, project)

    response = client.get(
        f"{settings.API_V1_STR}/projects/dashboard/financial-summary",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["project_count"] >= 1
    assert "total_purchase_price" in content
    assert "total_payments" in content
    assert "estimated_profit" in content
    assert "payments_by_category" in content
