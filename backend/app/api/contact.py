"""POST /api/contact - validated, rate-limited contact form submission."""
import logging

from fastapi import APIRouter, Depends, HTTPException, Request

from app.api.deps import get_contact_rate_limiter
from app.core.rate_limit import TokenBucketRateLimiter
from app.schemas.chat import ContactRequest, ContactResponse
from app.services.contact import store_contact_message

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/api/contact", response_model=ContactResponse)
def contact(
    payload: ContactRequest,
    request: Request,
    rate_limiter: TokenBucketRateLimiter = Depends(get_contact_rate_limiter),
) -> ContactResponse:
    client_ip = request.client.host if request.client else "unknown"
    if not rate_limiter.allow(client_ip):
        raise HTTPException(
            status_code=429,
            detail="Too many contact submissions. Please try again in a minute.",
        )

    store_contact_message(payload)
    return ContactResponse(success=True)
