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

export function ScriptCreator() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper("script", SCRAPER_CONFIG.script.endpoint);

  const [url, setUrl] = useState("");
  const [prompt, setPrompt] = useState("");
  const [library, setLibrary] = useState("beautifulsoup");

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await execute({
      url,
      prompt,
      api_key: apiKey,
      model: selectedModel,
      library,
    });
    if (response.ok) {
      toast.success("Script generated.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG.script.badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG.script.label}</h3>
          </div>
          <StatusBadge loading={loading} error={error} result={result} />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <UrlInput value={url} onChange={setUrl} />
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          examples={SCRAPER_CONFIG.script.examples}
        />

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Library</label>
          <select
            className="field"
            value={library}
            onChange={(event) => setLibrary(event.target.value)}
          >
            <option value="beautifulsoup">BeautifulSoup</option>
            <option value="scrapy">Scrapy</option>
            <option value="playwright">Playwright</option>
          </select>
        </div>

        <ModelSelector
          value={selectedModel}
          onChange={setModel}
          groups={modelGroups}
        />
        {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        <RunButton loading={loading} disabled={!url || !prompt}>
          Generate Python Script
        </RunButton>
      </form>

      <ResultPanel
        title="Generated Python Script"
        inputSummary={{ url, model: selectedModel, library }}
        result={result?.result}
        kind="code"
      />
    </div>
  );
}
