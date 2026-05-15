from scrapegraphai.graphs import OmniSearchGraph

from services.common import build_schema, serialize_result
from utils.config_builder import build_config, require_openai_compatible


def run_omni_search(payload):
    require_openai_compatible(payload.model, "Omni Search")
    schema = build_schema(payload.schema_definition, "OmniSearchSchema")
    graph = OmniSearchGraph(
        prompt=payload.prompt,
        config=build_config(
            payload.api_key,
            payload.model,
            extra={"max_results": payload.max_results, "max_images": 3},
        ),
        schema=schema,
    )
    return {"merged_result": serialize_result(graph.run())}
