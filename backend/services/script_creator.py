from scrapegraphai.graphs import ScriptCreatorGraph

from services.common import build_schema, serialize_result
from utils.config_builder import build_config


def run_script_creator(payload):
    schema = build_schema(payload.schema_definition, "ScriptCreatorSchema")
    graph = ScriptCreatorGraph(
        prompt=payload.prompt,
        source=str(payload.url),
        config=build_config(
            payload.api_key,
            payload.model,
            extra={"library": payload.library},
        ),
        schema=schema,
    )
    return serialize_result(graph.run())
