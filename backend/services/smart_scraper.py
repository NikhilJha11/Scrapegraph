from scrapegraphai.graphs import SmartScraperGraph

from services.common import build_schema, serialize_result
from utils.config_builder import build_config


def run_smart_scraper(payload):
    schema = build_schema(payload.schema_definition, "SmartScraperSchema")
    graph = SmartScraperGraph(
        prompt=payload.prompt,
        source=str(payload.url),
        config=build_config(payload.api_key, payload.model),
        schema=schema,
    )
    return serialize_result(graph.run())
