import os
from typing import Any

from fastapi import APIRouter, Header, HTTPException
from langchain.chat_models import init_chat_model

from models.schemas import KeyValidationRequest
from utils.config_builder import (
    SERVER_DEFAULT_API_KEY_SENTINEL,
    SUPPORTED_MODEL_GROUPS,
    apply_telemetry_preference,
    get_provider,
    normalize_model_name,
    provider_requires_api_key,
)

router = APIRouter(prefix="/api/config", tags=["config"])


def _build_validation_kwargs(api_key: str, model: str) -> dict[str, Any]:
    normalized = normalize_model_name(model)
    provider = get_provider(normalized)
    model_name = normalized.split("/", 1)[1]

    kwargs: dict[str, Any] = {
        "model": model_name,
        "model_provider": provider,
        "temperature": 0,
    }

    if provider_requires_api_key(provider):
        kwargs["api_key"] = api_key
    else:
        kwargs["base_url"] = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

    return kwargs


@router.post("/validate-key")
async def validate_key(
    payload: KeyValidationRequest,
    x_scrapegraphai_telemetry: str | None = Header(default="false"),
):
    telemetry_enabled = str(x_scrapegraphai_telemetry).lower() == "true"
    apply_telemetry_preference(telemetry_enabled)

    normalized_model = normalize_model_name(payload.model)
    provider = get_provider(normalized_model)
    api_key = payload.api_key
    if api_key == SERVER_DEFAULT_API_KEY_SENTINEL or not api_key:
        api_key = os.getenv("DEFAULT_LLM_API_KEY", "")

    if provider_requires_api_key(provider) and not api_key:
        raise HTTPException(status_code=400, detail="An API key is required for this provider.")

    try:
        model = init_chat_model(**_build_validation_kwargs(api_key, normalized_model))
        response = model.invoke("Reply with the single word OK.")
        content = getattr(response, "content", response)
        return {
            "success": True,
            "message": "Model credentials validated successfully.",
            "model": normalized_model,
            "provider": provider,
            "preview": str(content),
        }
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/models")
async def get_models():
    return {"success": True, "models": SUPPORTED_MODEL_GROUPS}
