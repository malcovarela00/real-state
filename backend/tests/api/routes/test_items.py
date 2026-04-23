import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app import crud
from app.core.config import settings
from app.models import ItemCreate, PaymentCategory
from tests.utils.item import create_random_item
from tests.utils.project import create_random_project


def test_create_item(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    project = create_random_project(db)
    data = {
        "concept": "Materiales de cocina",
        "amount": 1500,
        "category": "materials",
        "project_id": str(project.id),
        "notes": "Compra de griferia",
        "user_id": str(project.owner_id),
    }
    response = client.post(
        f"{settings.API_V1_STR}/items/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["concept"] == data["concept"]
    assert content["amount"] == data["amount"]
    assert content["project_id"] == data["project_id"]
    assert content["user_id"] == data["user_id"]
    assert "id" in content


def test_read_item(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    item = create_random_item(db)
    response = client.get(
        f"{settings.API_V1_STR}/items/{item.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["concept"] == item.concept
    assert content["amount"] == item.amount
    assert content["id"] == str(item.id)
    assert content["project_id"] == str(item.project_id)
    assert content["user_id"] == str(item.user_id)


def test_read_item_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{settings.API_V1_STR}/items/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    content = response.json()
    assert content["detail"] == "Item not found"


def test_read_item_not_enough_permissions(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    item = create_random_item(db)
    response = client.get(
        f"{settings.API_V1_STR}/items/{item.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 403
    content = response.json()
    assert content["detail"] == "Not enough permissions"


def test_read_items(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_item(db)
    create_random_item(db)
    response = client.get(
        f"{settings.API_V1_STR}/items/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert len(content["data"]) >= 2


def test_read_items_filters(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_item(db)
    project = create_random_project(db)
    crud.create_item(
        session=db,
        item_in=ItemCreate(
            concept="m1",
            amount=100,
            category=PaymentCategory.MATERIALS,
            project_id=project.id,
            user_id=project.owner_id,
        ),
    )
    crud.create_item(
        session=db,
        item_in=ItemCreate(
            concept="t1",
            amount=5000,
            category=PaymentCategory.TRAVEL,
            project_id=project.id,
            user_id=project.owner_id,
        ),
    )

    r1 = client.get(
        f"{settings.API_V1_STR}/items/",
        headers=superuser_token_headers,
        params={"project_id": str(project.id)},
    )
    assert r1.status_code == 200
    c1 = r1.json()
    assert c1["count"] == 2
    assert all(row["project_id"] == str(project.id) for row in c1["data"])

    r2 = client.get(
        f"{settings.API_V1_STR}/items/",
        headers=superuser_token_headers,
        params={"category": "travel"},
    )
    assert r2.status_code == 200
    c2 = r2.json()
    assert c2["count"] == 1
    assert c2["data"][0]["concept"] == "t1"

    r3 = client.get(
        f"{settings.API_V1_STR}/items/",
        headers=superuser_token_headers,
        params={"project_id": str(project.id), "min_amount": 200},
    )
    assert r3.status_code == 200
    c3 = r3.json()
    assert c3["count"] == 1
    assert c3["data"][0]["concept"] == "t1"


def test_read_items_rejects_inverted_amount_range(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{settings.API_V1_STR}/items/",
        headers=superuser_token_headers,
        params={"min_amount": 100, "max_amount": 50},
    )
    assert response.status_code == 422


def test_update_item(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    item = create_random_item(db)
    data = {"concept": "Pago actualizado", "amount": 2450}
    response = client.put(
        f"{settings.API_V1_STR}/items/{item.id}",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["concept"] == data["concept"]
    assert content["amount"] == data["amount"]
    assert content["id"] == str(item.id)
    assert content["project_id"] == str(item.project_id)


def test_update_item_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {"concept": "Pago actualizado", "amount": 2450}
    response = client.put(
        f"{settings.API_V1_STR}/items/{uuid.uuid4()}",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 404
    content = response.json()
    assert content["detail"] == "Item not found"


def test_update_item_not_enough_permissions(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    item = create_random_item(db)
    data = {"concept": "Pago actualizado", "amount": 2450}
    response = client.put(
        f"{settings.API_V1_STR}/items/{item.id}",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 403
    content = response.json()
    assert content["detail"] == "Not enough permissions"


def test_delete_item(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    item = create_random_item(db)
    response = client.delete(
        f"{settings.API_V1_STR}/items/{item.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["message"] == "Item deleted successfully"


def test_delete_item_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{settings.API_V1_STR}/items/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    content = response.json()
    assert content["detail"] == "Item not found"


def test_delete_item_not_enough_permissions(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    item = create_random_item(db)
    response = client.delete(
        f"{settings.API_V1_STR}/items/{item.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 403
    content = response.json()
    assert content["detail"] == "Not enough permissions"
