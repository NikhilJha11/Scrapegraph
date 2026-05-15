from scrapegraphai.graphs import SmartScraperLiteGraph

from utils.config_builder import build_config


def run_lite_scraper(payload):
    graph = SmartScraperLiteGraph(
        prompt=payload.prompt,
        source=str(payload.url),
        config=build_config(payload.api_key, payload.model),
    )
    return {"content": graph.run()}

