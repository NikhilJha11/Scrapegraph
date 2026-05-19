from __future__ import annotations

import csv
import io
import re
from typing import Any
from urllib.parse import urlparse

STANDARD_FIELDS = ("Name", "Title", "Account Name", "Domain")

HEADER_MAP: dict[str, str] = {
    # Name variations
    "name": "Name",
    "full name": "Name",
    "full_name": "Name",
    "contact": "Name",
    "contact name": "Name",
    "attendee": "Name",
    "attendee name": "Name",
    "person": "Name",
    "person name": "Name",
    "first last": "Name",
    # Title variations
    "title": "Title",
    "job title": "Title",
    "job_title": "Title",
    "designation": "Title",
    "role": "Title",
    "position": "Title",
    # Account / company variations
    "account": "Account Name",
    "account name": "Account Name",
    "account_name": "Account Name",
    "company": "Account Name",
    "company name": "Account Name",
    "company_name": "Account Name",
    "organization": "Account Name",
    "organisation": "Account Name",
    "employer": "Account Name",
    "org": "Account Name",
    # Domain variations
    "domain": "Domain",
    "company domain": "Domain",
    "company_domain": "Domain",
    "website": "Domain",
    "company website": "Domain",
    "company_website": "Domain",
    "url": "Domain",
    "site": "Domain",
    "homepage": "Domain",
}


def _canonical_header(raw: str) -> str:
    cleaned = (raw or "").strip().lower()
    cleaned = re.sub(r"[\s_\-]+", " ", cleaned)
    return cleaned.strip()


def _map_header(raw: str) -> str | None:
    return HEADER_MAP.get(_canonical_header(raw))


def _clean_domain(value: str | None) -> str:
    if not value:
        return ""
    raw = value.strip()
    if not raw:
        return ""
    if "://" not in raw:
        raw = f"http://{raw}"
    parsed = urlparse(raw)
    host = (parsed.netloc or parsed.path or "").strip().lower()
    host = host.split("/")[0]
    if host.startswith("www."):
        host = host[4:]
    return host


def normalize_record(record: dict[str, Any]) -> dict[str, str]:
    """Return a record with the four standardized keys (may have empty strings)."""
    out = {field: "" for field in STANDARD_FIELDS}
    for raw_key, value in record.items():
        mapped = _map_header(str(raw_key))
        if not mapped:
            continue
        text = "" if value is None else str(value).strip()
        if mapped == "Domain":
            text = _clean_domain(text)
        if text:
            out[mapped] = text
    return out


def normalize_csv_record(record: dict[str, Any]) -> dict[str, str]:
    return normalize_record(record)


def parse_csv_text(csv_text: str) -> list[dict[str, str]]:
    """Parse CSV text, ignoring empty/broken rows. Returns normalized records."""
    if not csv_text:
        return []

    buffer = io.StringIO(csv_text)
    try:
        sample = csv_text[:4096]
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
    except csv.Error:
        dialect = csv.excel

    reader = csv.DictReader(buffer, dialect=dialect)
    records: list[dict[str, str]] = []
    for raw in reader:
        if not raw:
            continue
        if not any((str(value).strip() if value else "") for value in raw.values()):
            continue
        normalized = normalize_record(raw)
        if any(normalized.values()):
            records.append(normalized)
    return records
