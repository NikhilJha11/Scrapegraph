import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { validateKey, getApiErrorMessage } from "../../lib/api";
import { isOllamaModel } from "../../lib/utils";
import { useAppStore } from "../../store/useAppStore";
import { ModelSelector } from "../Shared/ModelSelector";

export function ApiKeyModal({ open }) {
  const storedKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const modelGroups = useAppStore((state) => state.modelGroups);
  const setApiKey = useAppStore((state) => state.setApiKey);
  const setModel = useAppStore((state) => state.setModel);
  const setKeyModalOpen = useAppStore((state) => state.setKeyModalOpen);

  const [apiKey, setLocalApiKey] = useState(storedKey);
  const [model, setLocalModel] = useState(selectedModel);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setLocalApiKey(storedKey);
      setLocalModel(selectedModel);
      setError("");
    }
  }, [open, storedKey, selectedModel]);

  if (!open) {
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await validateKey({
        api_key: apiKey,
        model,
      });

      setModel(model);
      setApiKey(apiKey);
      setKeyModalOpen(false);
      toast.success(isOllamaModel(model) ? "Ollama connection ready." : "API key validated.");
    } catch (errorValue) {
      const message = getApiErrorMessage(errorValue);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-md">
      <form
        onSubmit={handleSubmit}
        className="panel w-full max-w-2xl space-y-6 p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            First Run Setup
          </p>
          <h2 className="mt-2 text-2xl font-bold text-ink">Connect your LLM</h2>
          <p className="mt-2 text-sm text-slate-600">
            Your key is stored only in this browser and is sent only to your chosen LLM provider.
          </p>
        </div>

        <ModelSelector
          value={model}
          onChange={setLocalModel}
          groups={modelGroups}
          label="Default model"
        />

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">API key</label>
          <input
            type="password"
            className="field"
            placeholder={isOllamaModel(model) ? "Optional for Ollama" : "Paste your provider key"}
            value={apiKey}
            onChange={(event) => setLocalApiKey(event.target.value)}
          />
        </div>

        {error ? (
          <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Ollama users can validate with a blank key if the local server is running.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:bg-slate-400"
          >
            {loading ? "Validating..." : "Validate & Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
