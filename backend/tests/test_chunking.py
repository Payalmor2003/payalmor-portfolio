from app.rag.chunking import _split_text, build_chunks


def test_split_text_respects_chunk_size_and_overlap():
    text = "A" * 50 + ". " + "B" * 50 + ". " + "C" * 50 + ". " + "D" * 50 + "."
    pieces = _split_text(text, chunk_size=80, overlap=20)
    assert len(pieces) > 1
    # Every piece should be roughly bounded by chunk_size (allow sentence-boundary slack).
    for piece in pieces:
        assert len(piece) <= 110


def test_split_text_returns_single_chunk_for_short_text():
    text = "Short text under the limit."
    pieces = _split_text(text, chunk_size=400, overlap=50)
    assert pieces == [text]


def test_build_chunks_produces_nonempty_chunks_with_source_tags():
    chunks = build_chunks(chunk_size=400, overlap=50)
    assert len(chunks) > 0
    for chunk in chunks:
        assert chunk.category
        assert chunk.item_id
        assert chunk.title
        assert chunk.text


def test_build_chunks_covers_all_categories():
    chunks = build_chunks(chunk_size=400, overlap=50)
    categories = {chunk.category for chunk in chunks}
    assert {"profile", "experience", "projects", "skills", "education", "contact"} <= categories
