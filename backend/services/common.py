from contextlib import contextmanager
from pathlib import Path

from pydantic import BaseModel

from scrapegraphai.nodes import graph_iterator_node

from utils.schema_factory import create_dynamic_schema


BACKEND_DIR = Path(__file__).resolve().parents[1]
AUDIO_DIR = BACKEND_DIR / "generated_audio"


def build_schema(schema_json: str | None, name: str):
    return create_dynamic_schema(schema_json, name)


def serialize_result(result):
    if isinstance(result, BaseModel):
        return result.model_dump()
    return result


@contextmanager
def graph_batchsize(batchsize: int | None):
    if batchsize is None:
        yield
        return

    original = graph_iterator_node.DEFAULT_BATCHSIZE
    graph_iterator_node.DEFAULT_BATCHSIZE = batchsize
    try:
        yield
    finally:
        graph_iterator_node.DEFAULT_BATCHSIZE = original

