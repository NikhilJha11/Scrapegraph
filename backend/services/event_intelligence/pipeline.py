from __future__ import annotations

from typing import Any

from scrapegraphai.graphs import SmartScraperGraph

from utils.config_builder import build_config

from .classifier import EXCLUDED_PERSONA, classify_title
from .dedupe import dedupe_accounts
from .enrich import enrich_missing_domains
from .normalize import normalize_record

SCRAPE_PROMPT = (
    "Extract every attendee, speaker, sponsor, exhibitor, or networking "
    "participant listed on this page. For each person return: full name "
    "('Name'), job title ('Title'), company name ('Account Name'), and "
    "company domain ('Domain') if shown. Return ONLY a JSON array of "
    "objects with those four keys. Omit a key when the value is unknown."
)


def _coerce_records(raw: Any) -> list[dict[str, Any]]:
    """Tease a list of person dicts out of whatever the scraper returned."""
    if raw is None:
        return []
    if isinstance(raw, list):
        return [r for r in raw if isinstance(r, dict)]
    if isinstance(raw, dict):
        for value in raw.values():
            if isinstance(value, list) and all(isinstance(item, dict) for item in value):
                return value
        return [raw]
    return []


def process_records(
    records: list[dict[str, Any]],
    *,
    api_key: str,
    model: str,
    enrich_domains: bool = True,
) -> dict[str, Any]:
    """Run the full filter → classify → dedupe → enrich pipeline.

    Returns a dict containing:
      - filtered: kept records with classification, before final stripping
      - excluded_count: how many rows were dropped by the persona filter
      - webhook_payload: the final {Account Name, Domain} list to POST
    """
    total_input = len(records)
    normalized = [normalize_record(r) for r in records]
    normalized = [r for r in normalized if any(r.values())]

    classified: list[dict[str, str]] = []
    excluded_count = 0
    for record in normalized:
        persona = classify_title(record.get("Title", ""))
        if persona == EXCLUDED_PERSONA:
            excluded_count += 1
            continue
        classified.append({**record, "Persona": persona})

    deduped = dedupe_accounts(classified)

    if enrich_domains:
        deduped = enrich_missing_domains(deduped, api_key=api_key, model=model)

    webhook_payload = [
        {"Account Name": r.get("Account Name", ""), "Domain": r.get("Domain", "")}
        for r in deduped
        if (r.get("Account Name") or "").strip()
    ]

    return {
        "input_count": total_input,
        "normalized_count": len(normalized),
        "excluded_count": excluded_count,
        "filtered": deduped,
        "webhook_payload": webhook_payload,
    }


def scrape_event_page(
    url: str,
    *,
    api_key: str,
    model: str,
) -> list[dict[str, Any]]:
    """Run SmartScraperGraph against an event/attendee page and return raw rows."""
    graph = SmartScraperGraph(
        prompt=SCRAPE_PROMPT,
        source=url,
        config=build_config(api_key, model),
    )
    raw = graph.run()
    return _coerce_records(raw)
