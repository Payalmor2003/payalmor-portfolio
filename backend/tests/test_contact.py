import json

import pytest


@pytest.fixture(autouse=True)
def _isolate_contact_log(tmp_path, monkeypatch):
    log_path = tmp_path / "contact_messages.jsonl"
    monkeypatch.setattr("app.core.config.CONTACT_LOG_PATH", log_path)
    yield log_path


def test_contact_accepts_valid_payload(client):
    response = client.post(
        "/api/contact",
        json={"name": "Jane Doe", "email": "jane@example.com", "message": "Hello Payal!"},
    )
    assert response.status_code == 200
    assert response.json() == {"success": True}


def test_contact_rejects_invalid_email(client):
    response = client.post(
        "/api/contact",
        json={"name": "Jane Doe", "email": "not-an-email", "message": "Hello"},
    )
    assert response.status_code == 422


def test_contact_rejects_missing_fields(client):
    response = client.post("/api/contact", json={"name": "Jane Doe"})
    assert response.status_code == 422
