"""Loads the knowledge base and splits it into overlapping text chunks.

Document Processing -> Text Chunking stage of the RAG pipeline.
"""
import json
from pathlib import Path

from app.core.config import KNOWLEDGE_BASE_DIR
from app.models.chunk import Chunk


def load_knowledge_base(kb_dir: Path = KNOWLEDGE_BASE_DIR) -> list[dict]:
    """Load every *.json file in the knowledge base directory.

    Each file has the shape: {"category": str, "items": [{"id", "title", "content"}]}.
    """
    documents: list[dict] = []
    for path in sorted(kb_dir.glob("*.json")):
        with path.open("r", encoding="utf-8") as fh:
            documents.append(json.load(fh))
    return documents


def _split_text(text: str, chunk_size: int, overlap: int) -> list[str]:
    """Split `text` into overlapping windows of ~chunk_size characters.

    Splits on sentence boundaries where possible so chunks stay readable;
    falls back to a hard character split for very long sentences.
    """
    text = text.strip()
    if len(text) <= chunk_size:
        return [text]

    chunks: list[str] = []
    start = 0
    length = len(text)
    step = max(1, chunk_size - overlap)
    while start < length:
        end = min(start + chunk_size, length)
        # Try to end the chunk on a sentence/period boundary for readability.
        if end < length:
            last_period = text.rfind(". ", start, end)
            if last_period != -1 and last_period > start + chunk_size // 2:
                end = last_period + 1
        chunk_text = text[start:end].strip()
        if chunk_text:
            chunks.append(chunk_text)
        if end >= length:
            break
        start += step
    return chunks


def build_chunks(
    kb_dir: Path = KNOWLEDGE_BASE_DIR,
    chunk_size: int = 400,
    overlap: int = 50,
) -> list[Chunk]:
    """Build the full list of `Chunk` objects from the knowledge base.

    Each chunk keeps a `source` tag (category + item id/title) so retrieved
    context can be cited back to the user.
    """
    documents = load_knowledge_base(kb_dir)
    chunks: list[Chunk] = []
    for document in documents:
        category = document["category"]
        for item in document["items"]:
            item_id = item["id"]
            title = item["title"]
            content = item["content"]
            # Prefix with title so short chunks remain self-describing once split.
            full_text = f"{title}: {content}"
            pieces = _split_text(full_text, chunk_size=chunk_size, overlap=overlap)
            for idx, piece in enumerate(pieces):
                chunk_id = f"{category}:{item_id}:{idx}"
                chunks.append(
                    Chunk(
                        chunk_id=chunk_id,
                        category=category,
                        item_id=item_id,
                        title=title,
                        text=piece,
                    )
                )
    return chunks
