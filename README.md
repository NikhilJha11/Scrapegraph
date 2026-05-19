# ScrapeGraphAI UI

A self-contained full-stack dashboard for AI-powered web scraping. Built with FastAPI and React + Vite. No local library clone required — the backend installs `scrapegraphai` directly from PyPI.

## Features

- 8 scraper modes: Smart, Multi, Web Search, Script Creator, Omni, Omni Search, Event Intelligence, Lite
- Multi-provider LLM support: OpenAI, Groq, Google Gemini, Ollama
- JSON / CSV export, clipboard copy, webhook delivery for Event Intelligence output
- Dynamic schema builder for structured extraction
- API key management with per-session key support

## Prerequisites

- Python 3.12+
- Node.js 18+ and npm 9+

## Quick Start

### Windows

```bat
run.bat
```

### Mac / Linux

```bash
chmod +x run.sh && ./run.sh
```

Then open `http://localhost:5173`.

## Manual Setup

### Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1       # Windows
# source .venv/bin/activate      # Mac/Linux
pip install -r requirements.txt
python -m playwright install chromium
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Configuration

Copy `backend/.env.example` to `backend/.env` and fill in your key:

```env
DEFAULT_LLM_API_KEY=your_key_here
SCRAPEGRAPHAI_TELEMETRY_ENABLED=false
PORT=8000
```

The frontend persists the API key, selected model, and telemetry preference in browser `localStorage`.

## Scraper Modes

| Mode | Description |
|------|-------------|
| Smart Scraper | Single-page extraction with optional output schema |
| Multi Scraper | One prompt across multiple URLs |
| Web Search | Search + scrape top results |
| Script Creator | Generate a reusable Python scraper |
| Omni Scraper | Text + image understanding (OpenAI only) |
| Omni Search | Search + image-aware extraction (OpenAI only) |
| Event Intelligence | Upload an attendee CSV or scrape an event page → classify titles → dedupe to unique accounts → POST to your webhook |
| Lite Scraper | Fast lightweight content extraction |

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Backend not reachable` | Start `uvicorn main:app --reload --port 8000` in `backend/` |
| `No module named scrapegraphai` | Re-run `pip install -r requirements.txt` inside the venv |
| Playwright errors | Run `python -m playwright install chromium` |
| Omni modes fail with non-OpenAI models | Switch to an OpenAI model — Omni Scraper / Omni Search require it |
| Event Intel webhook says "No webhook URL configured" | Set `EVENT_INTEL_WEBHOOK_URL` in `backend/.env` or paste a URL in the UI |
| Ollama validation fails | Confirm Ollama is running at `http://localhost:11434` and the model is pulled |

## Project Structure

```
├── backend/          FastAPI app
│   ├── main.py
│   ├── requirements.txt
│   ├── routers/
│   ├── services/
│   ├── models/
│   └── utils/
├── frontend/         React + Vite app
│   └── src/
├── run.bat           Windows one-command start
├── run.sh            Mac/Linux one-command start
└── README.md
```
