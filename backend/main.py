import os
import subprocess
import sys
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routers.config import router as config_router
from routers.scrape import router as scrape_router
from services.common import AUDIO_DIR
from utils.config_builder import apply_telemetry_preference

BACKEND_DIR = Path(__file__).resolve().parent
ENV_PATH = BACKEND_DIR / ".env"


def _playwright_cache_dir() -> Path:
    if sys.platform.startswith("win"):
        return Path.home() / "AppData" / "Local" / "ms-playwright"
    return Path.home() / ".cache" / "ms-playwright"


def ensure_playwright_installed() -> None:
    cache_dir = _playwright_cache_dir()
    has_browser = cache_dir.exists() and any("chromium" in item.name for item in cache_dir.iterdir())
    if has_browser:
        return

    subprocess.run(
        [sys.executable, "-m", "playwright", "install", "chromium"],
        check=False,
        cwd=BACKEND_DIR,
    )


@asynccontextmanager
async def lifespan(_: FastAPI):
    load_dotenv(ENV_PATH)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    apply_telemetry_preference(
        os.getenv("SCRAPEGRAPHAI_TELEMETRY_ENABLED", "false").lower() == "true"
    )
    ensure_playwright_installed()
    yield


app = FastAPI(title="ScrapeGraphAI UI Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

AUDIO_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/media", StaticFiles(directory=AUDIO_DIR), name="media")
app.include_router(config_router)
app.include_router(scrape_router)


@app.get("/")
async def health_check():
    return {"status": "ok"}
