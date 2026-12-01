def test_retriever_finds_vin_decoder_chunk_for_relevant_query(client):
    from app.rag.retriever import retrieve

    rag_index = client.app.state.rag_index
    results = retrieve(rag_index, "Tell me about the VIN decoder agent", top_k=4)

    assert len(results) > 0
    assert any("VIN decoder" in item.chunk.text for item in results)


def test_retriever_scores_are_descending(client):
    from app.rag.retriever import retrieve

    rag_index = client.app.state.rag_index
    results = retrieve(rag_index, "What programming languages does Payal know?", top_k=4)

    scores = [item.score for item in results]
    assert scores == sorted(scores, reverse=True)
