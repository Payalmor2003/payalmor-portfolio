def test_chat_degraded_mode_returns_unconfigured_and_extractive_answer(client):
    response = client.post("/api/chat", json={"message": "What is Payal's email?", "history": []})
    assert response.status_code == 200
    body = response.json()
    assert body["configured"] is False
    assert len(body["answer"]) > 0
    assert "isn't configured yet" in body["answer"]
    assert isinstance(body["sources"], list)
    assert len(body["sources"]) > 0


def test_chat_stream_degraded_mode_emits_single_chunk(client):
    with client.stream(
        "POST", "/api/chat/stream", json={"message": "What skills does Payal have?", "history": []}
    ) as response:
        assert response.status_code == 200
        chunks = list(response.iter_lines())
    assert any("isn't configured yet" in line for line in chunks if line)
    assert any('"type": "done"' in line for line in chunks if line)


def test_chat_rejects_empty_message(client):
    response = client.post("/api/chat", json={"message": "", "history": []})
    assert response.status_code == 422
