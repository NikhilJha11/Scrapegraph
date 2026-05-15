from pathlib import Path
from uuid import uuid4

from scrapegraphai.graphs import SpeechGraph

from services.common import AUDIO_DIR, serialize_result
from utils.config_builder import build_config, build_tts_config, require_openai_compatible


def run_speech_graph(payload):
    require_openai_compatible(payload.model, "Speech Graph")

    file_name = f"speech-{uuid4().hex}.mp3"
    output_path = AUDIO_DIR / file_name

    graph = SpeechGraph(
        prompt=payload.prompt,
        source=str(payload.url),
        config=build_config(
            payload.api_key,
            payload.model,
            extra={
                "tts_model": build_tts_config(payload.api_key, payload.voice),
                "output_path": str(output_path),
            },
        ),
    )
    answer = graph.run()

    return {
        "answer": serialize_result(answer),
        "audio_file": str(Path(output_path).resolve()),
        "audio_url": f"/media/{file_name}",
        "voice": payload.voice,
    }

