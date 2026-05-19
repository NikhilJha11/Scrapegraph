from __future__ import annotations

import re


_TLD_SUFFIX = re.compile(r"\.(com|io|co|net|org|ai|app|dev|cloud|inc)$", re.IGNORECASE)


def _norm_company_name(name: str) -> str:
    cleaned = (name or "").lower().strip()
    cleaned = _TLD_SUFFIX.sub("", cleaned)
    cleaned = re.sub(r"[\.,]", "", cleaned)
    cleaned = re.sub(r"\b(inc|llc|ltd|gmbh|corp|corporation|co|company|pvt|private|limited)\b", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def dedupe_accounts(records: list[dict[str, str]]) -> list[dict[str, str]]:
    """Collapse records down to unique accounts.

    Dedupe key priority:
      1) Domain (lower-cased)
      2) Normalized account name (lower-case, punctuation/suffixes stripped)

    Keeps the first occurrence; if a later record has a non-empty Domain
    and the kept one is missing it, fill it in.
    """
    by_domain: dict[str, int] = {}
    by_name: dict[str, int] = {}
    out: list[dict[str, str]] = []

    for record in records:
        account_name = (record.get("Account Name") or "").strip()
        domain = (record.get("Domain") or "").strip().lower()

        if not account_name and not domain:
            continue

        if domain and domain in by_domain:
            continue

        name_key = _norm_company_name(account_name) if account_name else ""

        if not domain and name_key and name_key in by_name:
            continue

        if domain and name_key and name_key in by_name:
            existing_idx = by_name[name_key]
            existing = out[existing_idx]
            if not (existing.get("Domain") or "").strip():
                existing["Domain"] = domain
                by_domain[domain] = existing_idx
            continue

        out.append({**record, "Domain": domain})
        idx = len(out) - 1
        if domain:
            by_domain[domain] = idx
        if name_key:
            by_name[name_key] = idx

    return out
