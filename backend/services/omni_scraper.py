from scrapegraphai.graphs import OmniScraperGraph

from services.common import build_schema, serialize_result
from utils.config_builder import build_config, require_openai_compatible


def run_omni_scraper(payload):
    require_openai_compatible(payload.model, "Omni Scraper")
    schema = build_schema(payload.schema_definition, "OmniScraperSchema")
    graph = OmniScraperGraph(
        prompt=payload.prompt,
        source=str(payload.url),
        config=build_config(
            payload.api_key,
            payload.model,
            extra={"max_images": 5 if payload.describe_images else 0},
        ),
        schema=schema,
    )
    return serialize_result(graph.run())
