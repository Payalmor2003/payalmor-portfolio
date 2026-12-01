def test_health_returns_ok_status(client):
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["index_loaded"] is True
    assert body["chunk_count"] > 0
    assert body["llm_configured"] is False
    assert body["llm_provider"] == "none"
