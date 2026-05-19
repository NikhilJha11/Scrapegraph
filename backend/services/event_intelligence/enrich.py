from __future__ import annotations

import json
import re

from langchain.chat_models import init_chat_model

from utils.config_builder import (
    SERVER_DEFAULT_API_KEY_SENTINEL,
    get_provider,
    normalize_model_name,
    provider_requires_api_key,
)

GENERIC_DOMAIN_TLDS = (".com",)

_STOP_WORDS = {
    "inc",
    "llc",
    "ltd",
    "the",
    "corp",
    "corporation",
    "co",
    "company",
    "pvt",
    "private",
    "limited",
    "gmbh",
    "and",
}


def infer_domain_from_name(name: str) -> str:
    """Cheap deterministic guess: strip suffixes, slugify, append .com.

    Used as a fallback when an LLM call isn't available. The output is
    guaranteed to look like a hostname but is NOT verified to resolve.
    """
    if not name:
        return ""
    tokens = re.split(r"\s+", name.strip().lower())
    stripped = [re.sub(r"[^a-z0-9]+", "", t) for t in tokens if t]
    cleaned = [t for t in stripped if t and t not in _STOP_WORDS]
    if not cleaned:
        return ""
    slug = "".join(cleaned)
    if not slug:
        return ""
    return f"{slug}.com"


def _resolve_api_key(api_key: str) -> str:
    import os

    if api_key == SERVER_DEFAULT_API_KEY_SENTINEL or not api_key:
        return os.getenv("DEFAULT_LLM_API_KEY", "")
    return api_key


def _llm_domain_lookup(api_key: str, model: str, names: list[str]) -> dict[str, str]:
    """Ask the LLM to return canonical domains for a batch of company names.

    Returns a mapping from company name → domain. Best-effort; missing
    entries fall back to deterministic inference.
    """
    if not names:
        return {}

    resolved_key = _resolve_api_key(api_key)
    normalized_model = normalize_model_name(model)
    provider = get_provider(normalized_model)
    if provider_requires_api_key(provider) and not resolved_key:
        return {}

    model_name = normalized_model.split("/", 1)[1]
    kwargs: dict = {
        "model": model_name,
        "model_provider": provider,
        "temperature": 0,
    }
    if provider_requires_api_key(provider):
        kwargs["api_key"] = resolved_key

    try:
        chat = init_chat_model(**kwargs)
    except Exception:
        return {}

    prompt = (
        "Return the official root web domain for each company below as JSON. "
        "Use the lowercase apex hostname only (e.g. \"hubspot.com\", not "
        "\"https://www.hubspot.com\"). If unsure, return an empty string for "
        "that entry. Respond with a JSON object whose keys are the input "
        "company names exactly as given.\n\n"
        f"Companies: {json.dumps(names)}"
    )
    try:
        response = chat.invoke(prompt)
    except Exception:
        return {}

    content = getattr(response, "content", response)
    if isinstance(content, list):
        content = "".join(part.get("text", "") if isinstance(part, dict) else str(part) for part in content)
    text = str(content).strip()

    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        return {}
    try:
        parsed = json.loads(match.group(0))
    except json.JSONDecodeError:
        return {}

    out: dict[str, str] = {}
    for k, v in parsed.items():
        if isinstance(v, str):
            domain = v.strip().lower()
            domain = re.sub(r"^https?://", "", domain).split("/")[0]
            if domain.startswith("www."):
                domain = domain[4:]
            out[str(k)] = domain
    return out


def enrich_missing_domains(
    records: list[dict[str, str]],
    api_key: str,
    model: str,
    *,
    use_llm: bool = True,
) -> list[dict[str, str]]:
    """Fill in the Domain field where blank.

    Strategy:
      1) Ask the configured LLM for a batch lookup (if credentials/model allow).
      2) For any still-missing, fall back to deterministic name → slug.com.
    """
    if not records:
        return records

    missing = [r for r in records if not (r.get("Domain") or "").strip() and (r.get("Account Name") or "").strip()]
    if not missing:
        return records

    lookup: dict[str, str] = {}
    if use_llm:
        unique_names = list({r["Account Name"]: None for r in missing}.keys())
        lookup = _llm_domain_lookup(api_key, model, unique_names)

    for record in missing:
        name = record["Account Name"]
        domain = lookup.get(name, "").strip()
        if not domain:
            domain = infer_domain_from_name(name)
        record["Domain"] = domain

    return records
