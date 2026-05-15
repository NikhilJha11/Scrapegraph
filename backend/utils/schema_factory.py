import json
from typing import Any

from pydantic import BaseModel, Field, create_model


PRIMITIVE_TYPE_MAP = {
    "string": str,
    "number": float,
    "integer": int,
    "boolean": bool,
}


def _infer_schema_fragment(value: Any) -> dict[str, Any]:
    if isinstance(value, dict):
        return {
            "type": "object",
            "properties": {key: _infer_schema_fragment(item) for key, item in value.items()},
            "required": list(value.keys()),
        }
    if isinstance(value, list):
        item_schema = _infer_schema_fragment(value[0]) if value else {"type": "string"}
        return {"type": "array", "items": item_schema}
    if isinstance(value, str) and value.lower() in PRIMITIVE_TYPE_MAP:
        return {"type": value.lower()}
    if isinstance(value, bool):
        return {"type": "boolean"}
    if isinstance(value, int):
        return {"type": "integer"}
    if isinstance(value, float):
        return {"type": "number"}
    return {"type": "string"}


def _normalize_schema_definition(raw_schema: Any) -> dict[str, Any]:
    if not isinstance(raw_schema, dict):
        raise ValueError("Schema JSON must resolve to an object.")

    if "type" in raw_schema:
        return raw_schema

    return {
        "type": "object",
        "properties": {key: _infer_schema_fragment(value) for key, value in raw_schema.items()},
        "required": list(raw_schema.keys()),
    }


def _build_python_type(schema: dict[str, Any], name: str) -> Any:
    schema_type = schema.get("type", "string")

    if schema_type == "object":
        properties = schema.get("properties", {})
        required = set(schema.get("required", []))
        fields: dict[str, tuple[Any, Any]] = {}

        for key, child_schema in properties.items():
            child_type = _build_python_type(child_schema, f"{name}_{key.title()}")
            description = child_schema.get("description")
            default = ... if key in required else None
            fields[key] = (
                child_type,
                Field(default=default, description=description),
            )

        return create_model(name, **fields)

    if schema_type == "array":
        item_schema = schema.get("items", {"type": "string"})
        item_type = _build_python_type(item_schema, f"{name}Item")
        return list[item_type]

    return PRIMITIVE_TYPE_MAP.get(schema_type, str)


def create_dynamic_schema(schema_json: str | None, model_name: str = "DynamicSchema") -> type[BaseModel] | None:
    if not schema_json:
        return None

    try:
        raw_schema = json.loads(schema_json)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Invalid schema JSON: {exc.msg}") from exc

    normalized = _normalize_schema_definition(raw_schema)
    python_type = _build_python_type(normalized, model_name)

    if isinstance(python_type, type) and issubclass(python_type, BaseModel):
        return python_type

    return create_model(model_name, result=(python_type, ...))

