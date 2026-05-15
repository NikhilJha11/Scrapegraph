import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import { SCRAPER_CONFIG } from "../../config/scrapers";
import { useAppStore } from "../../store/useAppStore";
import { useScraper } from "../../lib/useScraper";
import { ModelSelector } from "../Shared/ModelSelector";
import { PromptInput } from "../Shared/PromptInput";
import { ResultPanel } from "../Shared/ResultPanel";
import { RunButton } from "../Shared/RunButton";
import { SchemaBuilder } from "../Shared/SchemaBuilder";
import { StatusBadge } from "../Shared/StatusBadge";

export function MultiScraper() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper("multi", SCRAPER_CONFIG.multi.endpoint);

  const [urlsText, setUrlsText] = useState("");
  const [prompt, setPrompt] = useState("");
  const [parallel, setParallel] = useState(true);
  const [useSchema, setUseSchema] = useState(false);
  const [schemaJson, setSchemaJson] = useState("");
  const [schemaValid, setSchemaValid] = useState(true);

  const urls = useMemo(
    () => urlsText.split("\n").map((item) => item.trim()).filter(Boolean),
    [urlsText],
  );

  async function handleSubmit(event) {
    event.preventDefault();
    if (useSchema && !schemaValid) {
      toast.error("Fix the schema JSON before running.");
      return;
    }

    const response = await execute({
      urls,
      prompt,
      api_key: apiKey,
      model: selectedModel,
      schema_json: useSchema ? schemaJson : null,
      parallel,
    });

    if (response.ok) {
      toast.success("Multi scrape complete.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG.multi.badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG.multi.label}</h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
              {urls.length} URLs
            </span>
            <StatusBadge loading={loading} error={error} result={result} />
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">URL list</label>
            <span className="text-xs text-slate-500">One URL per line</span>
          </div>
          <textarea
            className="field min-h-[140px] resize-y"
            value={urlsText}
            onChange={(event) => setUrlsText(event.target.value)}
            placeholder={"https://example.com/page-1\nhttps://example.com/page-2"}
          />
        </div>

        <PromptInput
          value={prompt}
          onChange={setPrompt}
          examples={SCRAPER_CONFIG.multi.examples}
        />

        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-700">Parallel execution</p>
            <p className="text-xs text-slate-500">
              Turn this off to force one-at-a-time execution.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setParallel((value) => !value)}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              parallel ? "bg-ink text-white" : "bg-white text-slate-700"
            }`}
          >
            {parallel ? "On" : "Off"}
          </button>
        </div>

        <ModelSelector
          value={selectedModel}
          onChange={setModel}
          groups={modelGroups}
        />
        <SchemaBuilder
          enabled={useSchema}
          value={schemaJson}
          onToggle={setUseSchema}
          onChange={setSchemaJson}
          onValidityChange={setSchemaValid}
        />

        {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        <RunButton loading={loading} disabled={!urls.length || !prompt}>
          Run Multi Scraper
        </RunButton>
      </form>

      <ResultPanel
        title="Multi Scraper Output"
        inputSummary={{ urls: urls.length, model: selectedModel, parallel }}
        result={result?.result}
      />
    </div>
  );
}
