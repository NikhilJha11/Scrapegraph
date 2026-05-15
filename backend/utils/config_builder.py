import os
from copy import deepcopy

SERVER_DEFAULT_API_KEY_SENTINEL = "__SERVER_DEFAULT__"


SUPPORTED_MODEL_GROUPS = [
    {
        "label": "OpenAI",
        "provider": "openai",
        "models": [
            {
                "label": "gpt-4o-mini",
                "value": "openai/gpt-4o-mini",
                "supports_vision": False,
                "supports_speech": False,
            },
            {
                "label": "gpt-4o",
                "value": "openai/gpt-4o",
                "supports_vision": True,
                "supports_speech": True,
            },
            {
                "label": "gpt-3.5-turbo",
                "value": "openai/gpt-3.5-turbo",
                "supports_vision": False,
                "supports_speech": False,
            },
        ],
    },
    {
        "label": "Groq",
        "provider": "groq",
        "models": [
            {
                "label": "gemma-7b-it",
                "value": "groq/gemma-7b-it",
                "supports_vision": False,
                "supports_speech": False,
            },
            {
                "label": "llama3-8b-8192",
                "value": "groq/llama3-8b-8192",
                "supports_vision": False,
                "supports_speech": False,
            },
            {
                "label": "mixtral-8x7b-32768",
                "value": "groq/mixtral-8x7b-32768",
                "supports_vision": False,
                "supports_speech": False,
            },
        ],
    },
    {
        "label": "Google Gemini",
        "provider": "google_genai",
        "models": [
            {
                "label": "gemini-pro",
                "value": "google_genai/gemini-pro",
                "supports_vision": False,
                "supports_speech": False,
            },
            {
                "label": "gemini-1.5-flash-latest",
                "value": "google_genai/gemini-1.5-flash-latest",
                "supports_vision": False,
                "supports_speech": False,
            },
        ],
    },
    {
        "label": "Local (Ollama)",
        "provider": "ollama",
        "models": [
            {
                "label": "llama3.2",
                "value": "ollama/llama3.2",
                "supports_vision": False,
                "supports_speech": False,
            },
            {
                "label": "mistral",
                "value": "ollama/mistral",
                "supports_vision": False,
                "supports_speech": False,
            },
        ],
    },
]

MODEL_ALIAS_PREFIXES = {
    "google/": "google_genai/",
    "gemini/": "google_genai/",
}


def normalize_model_name(model: str) -> str:
    normalized = (model or "").strip()
    for alias, target in MODEL_ALIAS_PREFIXES.items():
        if normalized.startswith(alias):
            return normalized.replace(alias, target, 1)
    return normalized


def get_provider(model: str) -> str:
    normalized = normalize_model_name(model)
    if "/" not in normalized:
        raise ValueError(f"Model '{model}' must include a provider prefix.")
    return normalized.split("/", 1)[0]


def provider_requires_api_key(provider: str) -> bool:
    return provider != "ollama"


def require_openai_compatible(model: str, feature_name: str) -> None:
    provider = get_provider(model)
    if provider != "openai":
        raise ValueError(
            f"{feature_name} currently requires an OpenAI-compatible model in this app."
        )


def apply_telemetry_preference(enabled: bool) -> None:
    os.environ["SCRAPEGRAPHAI_TELEMETRY_ENABLED"] = "true" if enabled else "false"


def build_config(api_key: str, model: str, extra: dict | None = None) -> dict:
    normalized_model = normalize_model_name(model)
    provider = get_provider(normalized_model)
    resolved_api_key = api_key

    if api_key == SERVER_DEFAULT_API_KEY_SENTINEL or not api_key:
        resolved_api_key = os.getenv("DEFAULT_LLM_API_KEY", "")

    if provider_requires_api_key(provider) and not resolved_api_key:
        raise ValueError(f"An API key is required for provider '{provider}'.")

    llm_config = {
        "model": normalized_model,
        "temperature": 0,
    }

    if provider_requires_api_key(provider):
        llm_config["api_key"] = resolved_api_key

    if provider == "ollama":
        llm_config["base_url"] = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

    config = {
        "llm": llm_config,
        "verbose": False,
        "headless": True,
        "timeout": 480,
    }

    if extra:
        config.update(deepcopy(extra))

    return config


def build_tts_config(api_key: str, voice: str) -> dict:
    resolved_api_key = (
        os.getenv("DEFAULT_LLM_API_KEY", "")
        if api_key == SERVER_DEFAULT_API_KEY_SENTINEL or not api_key
        else api_key
    )
    if not resolved_api_key:
        raise ValueError("An OpenAI API key is required for speech synthesis.")
    return {"api_key": resolved_api_key, "model": "tts-1", "voice": voice}
