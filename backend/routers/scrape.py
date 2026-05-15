from time import perf_counter

from fastapi import APIRouter, Header
from fastapi.concurrency import run_in_threadpool

from models.schemas import (
    LiteScraperRequest,
    MultiScraperRequest,
    OmniScraperRequest,
    OmniSearchRequest,
    ScriptCreatorRequest,
    SearchGraphRequest,
    SmartScraperRequest,
    SpeechGraphRequest,
)
from services.lite_scraper import run_lite_scraper
from services.multi_scraper import run_multi_scraper
from services.omni_scraper import run_omni_scraper
from services.omni_search import run_omni_search
from services.script_creator import run_script_creator
from services.search_graph import run_search_graph
from services.smart_scraper import run_smart_scraper
from services.speech_graph import run_speech_graph
from utils.config_builder import apply_telemetry_preference

router = APIRouter(prefix="/api/scrape", tags=["scrape"])


async def _run_with_envelope(handler, payload, telemetry_header: str | None):
    apply_telemetry_preference(str(telemetry_header).lower() == "true")
    started = perf_counter()

    try:
        result = await run_in_threadpool(handler, payload)
        return {
            "success": True,
            "result": result,
            "error": None,
            "duration_ms": int((perf_counter() - started) * 1000),
        }
    except Exception as exc:
        return {
            "success": False,
            "result": None,
            "error": str(exc),
            "duration_ms": int((perf_counter() - started) * 1000),
        }


@router.post("/smart")
async def smart_scraper(
    payload: SmartScraperRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_smart_scraper, payload, x_scrapegraphai_telemetry)


@router.post("/multi")
async def multi_scraper(
    payload: MultiScraperRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_multi_scraper, payload, x_scrapegraphai_telemetry)


@router.post("/search")
async def search_graph(
    payload: SearchGraphRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_search_graph, payload, x_scrapegraphai_telemetry)


@router.post("/script")
async def script_creator(
    payload: ScriptCreatorRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_script_creator, payload, x_scrapegraphai_telemetry)


@router.post("/omni")
async def omni_scraper(
    payload: OmniScraperRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_omni_scraper, payload, x_scrapegraphai_telemetry)


@router.post("/omni-search")
async def omni_search(
    payload: OmniSearchRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_omni_search, payload, x_scrapegraphai_telemetry)


@router.post("/speech")
async def speech_graph(
    payload: SpeechGraphRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_speech_graph, payload, x_scrapegraphai_telemetry)


@router.post("/lite")
async def lite_scraper(
    payload: LiteScraperRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    return await _run_with_envelope(run_lite_scraper, payload, x_scrapegraphai_telemetry)
