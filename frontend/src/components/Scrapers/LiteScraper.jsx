import { useState } from "react";
import toast from "react-hot-toast";

import { SCRAPER_CONFIG } from "../../config/scrapers";
import { useAppStore } from "../../store/useAppStore";
import { useScraper } from "../../lib/useScraper";
import { ModelSelector } from "../Shared/ModelSelector";
import { PromptInput } from "../Shared/PromptInput";
import { ResultPanel } from "../Shared/ResultPanel";
import { RunButton } from "../Shared/RunButton";
import { StatusBadge } from "../Shared/StatusBadge";
import { UrlInput } from "../Shared/UrlInput";

export function LiteScraper() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper("lite", SCRAPER_CONFIG.lite.endpoint);

  const [url, setUrl] = useState("");
  const [prompt, setPrompt] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await execute({
      url,
      prompt,
      api_key: apiKey,
      model: selectedModel,
    });
    if (response.ok) {
      toast.success("Lite scrape complete.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG.lite.badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG.lite.label}</h3>
          </div>
          <StatusBadge loading={loading} error={error} result={result} />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Lite mode is faster and lighter. It is best for simple pages where you mainly want parsed content back quickly.
        </div>
        <UrlInput value={url} onChange={setUrl} />
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          examples={SCRAPER_CONFIG.lite.examples}
        />
        <ModelSelector
          value={selectedModel}
          onChange={setModel}
          groups={modelGroups}
        />
        {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        <RunButton loading={loading} disabled={!url || !prompt}>
          Run Lite Scraper
        </RunButton>
      </form>

      <ResultPanel
        title="Lite Scraper Output"
        inputSummary={{ url, model: selectedModel }}
        result={result?.result}
      />
    </div>
  );
}
