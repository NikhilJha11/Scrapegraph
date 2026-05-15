from scrapegraphai.graphs import SmartScraperMultiGraph

from services.common import build_schema, graph_batchsize, serialize_result
from utils.config_builder import build_config


def run_multi_scraper(payload):
    schema = build_schema(payload.schema_definition, "MultiScraperSchema")
    config = build_config(payload.api_key, payload.model)
    batchsize = None if payload.parallel else 1

    with graph_batchsize(batchsize):
        graph = SmartScraperMultiGraph(
            prompt=payload.prompt,
            source=[str(url) for url in payload.urls],
            config=config,
            schema=schema,
        )
        merged = graph.run()

    final_state = graph.final_state or {}
    return {
        "results": [serialize_result(item) for item in final_state.get("results", [])],
        "merged_result": serialize_result(merged),
        "parallel": payload.parallel,
        "url_count": len(payload.urls),
    }
