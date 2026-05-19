from __future__ import annotations

from time import perf_counter

from fastapi import APIRouter, Header, HTTPException
from fastapi.concurrency import run_in_threadpool

from models.schemas import (
    EventIntelCsvRequest,
    EventIntelProcessRequest,
    EventIntelScrapeRequest,
    EventIntelWebhookRequest,
)
from services.event_intelligence import (
    parse_csv_text,
    process_records,
    scrape_event_page,
    send_to_webhook,
)
from utils.config_builder import apply_telemetry_preference

router = APIRouter(prefix="/api/event-intel", tags=["event-intel"])


def _envelope(started: float, *, success: bool, result=None, error: str | None = None):
    return {
        "success": success,
        "result": result,
        "error": error,
        "duration_ms": int((perf_counter() - started) * 1000),
    }


@router.post("/csv")
async def process_csv(
    payload: EventIntelCsvRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    apply_telemetry_preference(str(x_scrapegraphai_telemetry).lower() == "true")
    started = perf_counter()

    try:
        records = await run_in_threadpool(parse_csv_text, payload.csv_text)
        result = await run_in_threadpool(
            process_records,
            records,
            api_key=payload.api_key,
            model=payload.model,
            enrich_domains=payload.enrich_domains,
        )
        return _envelope(started, success=True, result=result)
    except Exception as exc:
        return _envelope(started, success=False, error=str(exc))


@router.post("/process")
async def process_raw(
    payload: EventIntelProcessRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    apply_telemetry_preference(str(x_scrapegraphai_telemetry).lower() == "true")
    started = perf_counter()

    try:
        result = await run_in_threadpool(
            process_records,
            payload.records,
            api_key=payload.api_key,
            model=payload.model,
            enrich_domains=payload.enrich_domains,
        )
        return _envelope(started, success=True, result=result)
    except Exception as exc:
        return _envelope(started, success=False, error=str(exc))


@router.post("/scrape")
async def scrape_and_process(
    payload: EventIntelScrapeRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    apply_telemetry_preference(str(x_scrapegraphai_telemetry).lower() == "true")
    started = perf_counter()

    try:
        raw = await run_in_threadpool(
            scrape_event_page,
            str(payload.url),
            api_key=payload.api_key,
            model=payload.model,
        )
        result = await run_in_threadpool(
            process_records,
            raw,
            api_key=payload.api_key,
            model=payload.model,
            enrich_domains=payload.enrich_domains,
        )
        result["scraped_count"] = len(raw)
        return _envelope(started, success=True, result=result)
    except Exception as exc:
        return _envelope(started, success=False, error=str(exc))


@router.post("/webhook")
async def deliver_webhook(payload: EventIntelWebhookRequest):
    started = perf_counter()
    if not payload.payload:
        raise HTTPException(status_code=400, detail="Empty payload — nothing to deliver.")
    try:
        delivery = await run_in_threadpool(
            send_to_webhook,
            payload.payload,
            payload.webhook_url,
        )
        return _envelope(started, success=delivery["success"], result=delivery, error=delivery["error"] if not delivery["success"] else None)
    except Exception as exc:
        return _envelope(started, success=False, error=str(exc))
