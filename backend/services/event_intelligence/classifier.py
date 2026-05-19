from __future__ import annotations

import re

EXCLUDED_PERSONA = "NA"

EXCLUDE_KEYWORDS = ("student", "intern", "account executive")

CXO_KEYWORDS = (
    "ceo",
    "cto",
    "cfo",
    "coo",
    "cpo",
    "cro",
    "cio",
    "cdo",
    "chief executive",
    "president",
    "co-founder",
    "cofounder",
    "co founder",
)

EVENTS_KEYWORDS = (
    "event",
    "conference",
    "tradeshow",
    "trade show",
    "meeting planner",
    "experiential",
)

FIELD_MARKETING_KEYWORDS = ("field marketing",)

MARKETING_OPS_KEYWORDS = (
    "marketing operations",
    "marketing ops",
    "revops",
    "rev ops",
    "revenue operations",
    "martech",
    "marketing automation",
)

DEMAND_GEN_KEYWORDS = (
    "demand gen",
    "demand generation",
    "growth marketing",
    "acquisition marketing",
    "lead generation",
)

MARKETING_LEADER_SECONDARY = (
    "director",
    "vp",
    "vice president",
    "head",
    "chief marketing",
)


def _phrase_pattern(phrase: str) -> re.Pattern[str]:
    parts = re.split(r"\s+", phrase.strip())
    escaped = r"[\s\-]+".join(re.escape(p) for p in parts)
    return re.compile(rf"(?<![A-Za-z0-9]){escaped}(?![A-Za-z0-9])", re.IGNORECASE)


def _compile_all(keywords: tuple[str, ...]) -> tuple[re.Pattern[str], ...]:
    return tuple(_phrase_pattern(kw) for kw in keywords)


_EXCLUDE_PATTERNS = _compile_all(EXCLUDE_KEYWORDS)
_CXO_PATTERNS = _compile_all(CXO_KEYWORDS)
_EVENTS_PATTERNS = _compile_all(EVENTS_KEYWORDS)
_FIELD_MARKETING_PATTERNS = _compile_all(FIELD_MARKETING_KEYWORDS)
_MARKETING_OPS_PATTERNS = _compile_all(MARKETING_OPS_KEYWORDS)
_DEMAND_GEN_PATTERNS = _compile_all(DEMAND_GEN_KEYWORDS)
_MARKETING_LEADER_SECONDARY_PATTERNS = _compile_all(MARKETING_LEADER_SECONDARY)
_MARKETING_PATTERN = _phrase_pattern("marketing")


def _matches_any(text: str, patterns: tuple[re.Pattern[str], ...]) -> bool:
    return any(p.search(text) for p in patterns)


def classify_title(title: str | None) -> str:
    """Classify a person title into a persona bucket.

    Returns the persona label, or EXCLUDED_PERSONA ("NA") if the row
    should be filtered out.

    Matching is whole-word / whole-phrase so short acronyms like "CTO"
    don't accidentally match inside longer words ("director").
    """
    if not title:
        return EXCLUDED_PERSONA

    normalized = title.strip()
    if not normalized:
        return EXCLUDED_PERSONA

    if _matches_any(normalized, _EXCLUDE_PATTERNS):
        return EXCLUDED_PERSONA

    if _matches_any(normalized, _CXO_PATTERNS):
        return "CXO"

    if _matches_any(normalized, _EVENTS_PATTERNS):
        return "Events"

    if _matches_any(normalized, _FIELD_MARKETING_PATTERNS):
        return "Field Marketing"

    if _matches_any(normalized, _MARKETING_OPS_PATTERNS):
        return "Marketing Ops"

    if _matches_any(normalized, _DEMAND_GEN_PATTERNS):
        return "Demand Gen"

    has_marketing = bool(_MARKETING_PATTERN.search(normalized))
    if has_marketing and _matches_any(normalized, _MARKETING_LEADER_SECONDARY_PATTERNS):
        return "Marketing Leaders"

    if has_marketing:
        return "Marketing General"

    return EXCLUDED_PERSONA
