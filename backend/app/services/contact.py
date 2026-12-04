"""Contact form persistence: appends validated submissions to a local JSONL
file, and (if SMTP is configured) emails a notification. The file alone is
not reliable on hosts with ephemeral storage (e.g. Render's free tier wipes
the filesystem on every redeploy/restart), so email is the primary channel
once configured.
"""
import json
import logging
import smtplib
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

from app.core import config as config_module
from app.schemas.chat import ContactRequest

logger = logging.getLogger(__name__)


def _send_email_notification(payload: ContactRequest, settings: config_module.Settings) -> None:
    if not (settings.smtp_username and settings.smtp_password and settings.contact_notify_email):
        return

    message = EmailMessage()
    message["Subject"] = f"Portfolio contact form: {payload.name}"
    message["From"] = settings.smtp_username
    message["To"] = settings.contact_notify_email
    message["Reply-To"] = payload.email
    message.set_content(
        f"Name: {payload.name}\nEmail: {payload.email}\n\nMessage:\n{payload.message}"
    )

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
            server.starttls()
            server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(message)
        logger.info("Sent contact notification email for %s", payload.email)
    except Exception:
        # Never let an email failure break the contact form submission -
        # the message is still persisted to the log file below.
        logger.exception("Failed to send contact notification email")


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

    _send_email_notification(payload, config_module.get_settings())
