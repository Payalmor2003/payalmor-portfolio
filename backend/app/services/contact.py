"""Contact form persistence: appends validated submissions to a local JSONL
file, and (if Resend is configured) emails a notification. The file alone is
not reliable on hosts with ephemeral storage (e.g. Render's free tier wipes
the filesystem on every redeploy/restart), so email is the primary channel
once configured.

Uses the Resend HTTPS API rather than SMTP because Render's free tier blocks
outbound SMTP ports (25/587) entirely, which makes Gmail/SMTP delivery
impossible from that host.
"""
import json
import logging
from datetime import datetime, timezone
from pathlib import Path

import httpx

from app.core import config as config_module
from app.schemas.chat import ContactRequest

logger = logging.getLogger(__name__)

RESEND_API_URL = "https://api.resend.com/emails"
# Resend's shared sender address - works without verifying a custom domain.
RESEND_FROM_ADDRESS = "Portfolio Contact Form <onboarding@resend.dev>"


def _send_email_notification(payload: ContactRequest, settings: config_module.Settings) -> None:
    if not (settings.resend_api_key and settings.contact_notify_email):
        return

    try:
        response = httpx.post(
            RESEND_API_URL,
            headers={"Authorization": f"Bearer {settings.resend_api_key}"},
            json={
                "from": RESEND_FROM_ADDRESS,
                "to": [settings.contact_notify_email],
                "reply_to": payload.email,
                "subject": f"Portfolio contact form: {payload.name}",
                "text": f"Name: {payload.name}\nEmail: {payload.email}\n\nMessage:\n{payload.message}",
            },
            timeout=10,
        )
        response.raise_for_status()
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
