from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient


def _register(client: TestClient, email: str) -> str:
    response = client.post(
        "/auth/register",
        json={"email": email, "password": "secure-password"},
    )
    assert response.status_code == 201
    return response.json()["access_token"]


def _create_item(client: TestClient, token: str) -> int:
    response = client.post(
        "/admin/items",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Conference room",
            "description": "A bright room with a table, projector, and reliable Wi-Fi.",
            "image_url": "https://images.unsplash.com/photo-1497366811353-6870744d04b2",
            "is_active": True,
        },
    )
    assert response.status_code == 201
    return response.json()["id"]


def test_overlapping_bookings_are_rejected(client: TestClient) -> None:
    admin_token = _register(client, "admin@example.com")
    user_token = _register(client, "user@example.com")
    item_id = _create_item(client, admin_token)
    start = datetime.now(UTC) + timedelta(days=1)
    end = start + timedelta(hours=2)

    first = client.post(
        "/bookings",
        headers={"Authorization": f"Bearer {user_token}"},
        json={
            "item_id": item_id,
            "start_datetime": start.isoformat(),
            "end_datetime": end.isoformat(),
        },
    )
    assert first.status_code == 201

    overlapping = client.post(
        "/bookings",
        headers={"Authorization": f"Bearer {user_token}"},
        json={
            "item_id": item_id,
            "start_datetime": (start + timedelta(minutes=30)).isoformat(),
            "end_datetime": (end + timedelta(minutes=30)).isoformat(),
        },
    )
    assert overlapping.status_code == 409


def test_user_can_only_cancel_own_booking(client: TestClient) -> None:
    admin_token = _register(client, "admin@example.com")
    first_user_token = _register(client, "first@example.com")
    second_user_token = _register(client, "second@example.com")
    item_id = _create_item(client, admin_token)
    start = datetime.now(UTC) + timedelta(days=1)

    booking = client.post(
        "/bookings",
        headers={"Authorization": f"Bearer {first_user_token}"},
        json={
            "item_id": item_id,
            "start_datetime": start.isoformat(),
            "end_datetime": (start + timedelta(hours=1)).isoformat(),
        },
    )
    assert booking.status_code == 201
    booking_id = booking.json()["id"]

    forbidden_cancel = client.delete(
        f"/bookings/{booking_id}",
        headers={"Authorization": f"Bearer {second_user_token}"},
    )
    assert forbidden_cancel.status_code == 404

    own_cancel = client.delete(
        f"/bookings/{booking_id}",
        headers={"Authorization": f"Bearer {first_user_token}"},
    )
    assert own_cancel.status_code == 200
    assert own_cancel.json()["status"] == "cancelled"
