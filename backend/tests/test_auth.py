from fastapi.testclient import TestClient


def test_register_login_and_me(client: TestClient) -> None:
    register_response = client.post(
        "/auth/register",
        json={"email": "admin@example.com", "password": "secure-password"},
    )
    assert register_response.status_code == 201
    register_body = register_response.json()
    assert register_body["user"]["email"] == "admin@example.com"
    assert register_body["user"]["role"] == "admin"
    assert register_body["access_token"]

    login_response = client.post(
        "/auth/login",
        json={"email": "admin@example.com", "password": "secure-password"},
    )
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_response.status_code == 200
    assert me_response.json()["email"] == "admin@example.com"


def test_duplicate_registration_is_rejected(client: TestClient) -> None:
    payload = {"email": "user@example.com", "password": "secure-password"}
    assert client.post("/auth/register", json=payload).status_code == 201
    response = client.post("/auth/register", json=payload)
    assert response.status_code == 409
