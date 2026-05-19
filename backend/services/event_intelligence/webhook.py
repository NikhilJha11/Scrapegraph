from __future__ import annotations

import logging
import os
import time
from typing import Any

import httpx

logger = logging.getLogger(__name__)

WEBHOOK_ENV_VAR = "EVENT_INTEL_WEBHOOK_URL"
DEFAULT_TIMEOUT_SECONDS = 30.0
DEFAULT_MAX_RETRIES = 3
DEFAULT_BACKOFF_SECONDS = 1.5


def _resolve_url(explicit: str | None) -> str:
    if explicit:
        return explicit.strip()
    return (os.getenv(WEBHOOK_ENV_VAR) or "").strip()


def send_to_webhook(
    payload: list[dict[str, Any]],
    webhook_url: str | None = None,
    *,
    timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS,
    max_retries: int = DEFAULT_MAX_RETRIES,
    backoff_seconds: float = DEFAULT_BACKOFF_SECONDS,
) -> dict[str, Any]:
    """POST the final payload to the configured webhook.

    Returns a dict describing the attempt — success/failure, the URL used,
    HTTP status (if any), final attempt count, and any error string.
    """
    url = _resolve_url(webhook_url)
    if not url:
        return {
            "success": False,
            "url": "",
            "attempts": 0,
            "status_code": None,
            "error": f"No webhook URL configured. Set {WEBHOOK_ENV_VAR} or pass one in the UI.",
            "response_preview": None,
        }

    last_error: str | None = None
    status_code: int | None = None
    response_preview: str | None = None

    for attempt in range(1, max_retries + 1):
        try:
            with httpx.Client(timeout=timeout_seconds) as client:
                response = client.post(url, json=payload)
            status_code = response.status_code
            response_preview = (response.text or "")[:500]
            if 200 <= status_code < 300:
                return {
                    "success": True,
                    "url": url,
                    "attempts": attempt,
                    "status_code": status_code,
                    "error": None,
                    "response_preview": response_preview,
                }
            last_error = f"HTTP {status_code}: {response_preview}"
            logger.warning("Webhook attempt %d failed: %s", attempt, last_error)
        except httpx.HTTPError as exc:
            last_error = str(exc)
            logger.warning("Webhook attempt %d errored: %s", attempt, last_error)

        if attempt < max_retries:
            time.sleep(backoff_seconds * attempt)

    return {
        "success": False,
        "url": url,
        "attempts": max_retries,
        "status_code": status_code,
        "error": last_error or "Webhook delivery failed.",
        "response_preview": response_preview,
    }
