import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { SCRAPER_CONFIG } from "../../config/scrapers";
import { useAppStore } from "../../store/useAppStore";
import { useScraper } from "../../lib/useScraper";
import { ModelSelector } from "../Shared/ModelSelector";
import { PromptInput } from "../Shared/PromptInput";
import { ResultPanel } from "../Shared/ResultPanel";
import { RunButton } from "../Shared/RunButton";
import { StatusBadge } from "../Shared/StatusBadge";

export function OmniSearch() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper(
    "omni-search",
    SCRAPER_CONFIG["omni-search"].endpoint,
  );

  const [prompt, setPrompt] = useState("");
  const [maxResults, setMaxResults] = useState(3);

  useEffect(() => {
    if (!selectedModel.startsWith("openai/")) {
      setModel("openai/gpt-4o");
    }
  }, [selectedModel, setModel]);

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await execute({
      prompt,
      api_key: apiKey,
      model: selectedModel,
      max_results: maxResults,
    });
    if (response.ok) {
      toast.success("Omni search complete.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG["omni-search"].badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG["omni-search"].label}</h3>
          </div>
          <StatusBadge loading={loading} error={error} result={result} />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Omni search also depends on OpenAI-style image analysis in the current ScrapeGraphAI implementation.
        </div>
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          examples={SCRAPER_CONFIG["omni-search"].examples}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">Max results</label>
            <span className="text-xs text-slate-500">{maxResults} pages</span>
          </div>
          <input
            type="range"
            min="1"
            max="5"
            value={maxResults}
            onChange={(event) => setMaxResults(Number(event.target.value))}
            className="w-full"
          />
        </div>

        <ModelSelector
          value={selectedModel}
          onChange={setModel}
          groups={modelGroups}
          openAiOnly
        />
        {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        <RunButton loading={loading} disabled={!prompt}>
          Run Omni Search
        </RunButton>
      </form>

      <ResultPanel
        title="Omni Search Output"
        inputSummary={{ model: selectedModel, maxResults, prompt }}
        result={result?.result}
      />
    </div>
  );
}
