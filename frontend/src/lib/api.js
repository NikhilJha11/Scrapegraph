import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000,
});

function telemetryHeaders() {
  const stored = window.localStorage.getItem("sgai-telemetry-enabled");
  const enabled = stored === "true";
  return {
    "X-ScrapeGraphAI-Telemetry": String(enabled),
  };
}

export async function fetchModels() {
  const { data } = await client.get("/config/models", {
    headers: telemetryHeaders(),
  });
  return data;
}

export async function validateKey(payload) {
  const { data } = await client.post("/config/validate-key", payload, {
    headers: telemetryHeaders(),
  });
  return data;
}

export async function runScraper(endpoint, payload) {
  const { data } = await client.post(endpoint, payload, {
    headers: telemetryHeaders(),
  });
  return data;
}

export function getApiErrorMessage(error) {
  return (
    error?.response?.data?.detail ||
    error?.response?.data?.error ||
    error?.message ||
    "Backend not reachable."
  );
}
