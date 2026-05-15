from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class KeyValidationRequest(BaseModel):
    api_key: str = ""
    model: str = "openai/gpt-4o-mini"


class SchemaRequestBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    schema_definition: Optional[str] = Field(
        default=None,
        alias="schema_json",
        serialization_alias="schema_json",
    )


class SmartScraperRequest(SchemaRequestBase):
    url: HttpUrl
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o-mini"


class MultiScraperRequest(SchemaRequestBase):
    urls: list[HttpUrl] = Field(..., min_length=1)
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o-mini"
    parallel: bool = True


class SearchGraphRequest(SchemaRequestBase):
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o-mini"
    max_results: int = Field(default=5, ge=1, le=10)


class ScriptCreatorRequest(SchemaRequestBase):
    url: HttpUrl
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o-mini"
    library: Literal["beautifulsoup", "scrapy", "playwright"] = "beautifulsoup"


class OmniScraperRequest(SchemaRequestBase):
    url: HttpUrl
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o"
    describe_images: bool = True


class OmniSearchRequest(SchemaRequestBase):
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o"
    max_results: int = Field(default=3, ge=1, le=5)


class SpeechGraphRequest(BaseModel):
    url: HttpUrl
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o"
    voice: Literal["alloy", "echo", "fable", "onyx", "nova", "shimmer"] = "alloy"


class LiteScraperRequest(BaseModel):
    url: HttpUrl
    prompt: str = Field(..., min_length=1)
    api_key: str = ""
    model: str = "openai/gpt-4o-mini"
