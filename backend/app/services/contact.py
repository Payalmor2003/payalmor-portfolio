"""Contact form persistence: appends validated submissions to a local JSONL file."""
import json
import logging
from datetime import datetime, timezone
from pathlib import Path

from app.core import config as config_module
from app.schemas.chat import ContactRequest

logger = logging.getLogger(__name__)


def store_contact_message(payload: ContactRequest, log_path: Path | None = None) -> None:
    # Resolved lazily (rather than as a default-arg) so tests can monkeypatch
    # app.core.config.CONTACT_LOG_PATH to redirect writes to a temp file.
    log_path = log_path or config_module.CONTACT_LOG_PATH
    log_path.parent.mkdir(parents=True, exist_ok=True)
    record = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "name": payload.name,
        "email": payload.email,
        "message": payload.message,
    }
    with log_path.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(record, ensure_ascii=False) + "\n")
    logger.info("Stored contact message from %s", payload.email)
