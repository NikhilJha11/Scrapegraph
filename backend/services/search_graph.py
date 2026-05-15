from scrapegraphai.graphs import SearchGraph

from services.common import build_schema, serialize_result
from utils.config_builder import build_config


def run_search_graph(payload):
    schema = build_schema(payload.schema_definition, "SearchGraphSchema")
    graph = SearchGraph(
        prompt=payload.prompt,
        config=build_config(
            payload.api_key,
            payload.model,
            extra={"max_results": payload.max_results},
        ),
        schema=schema,
    )
    result = graph.run()
    return {
        "considered_urls": graph.get_considered_urls(),
        "merged_result": serialize_result(result),
    }
