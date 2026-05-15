import { useState } from "react";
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

export function SearchScraper() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper("search", SCRAPER_CONFIG.search.endpoint);

  const [prompt, setPrompt] = useState("");
  const [maxResults, setMaxResults] = useState(5);
  const [useSchema, setUseSchema] = useState(false);
  const [schemaJson, setSchemaJson] = useState("");
  const [schemaValid, setSchemaValid] = useState(true);

  async function handleSubmit(event) {
    event.preventDefault();
    if (useSchema && !schemaValid) {
      toast.error("Fix the schema JSON before running.");
      return;
    }
    const response = await execute({
      prompt,
      api_key: apiKey,
      model: selectedModel,
      max_results: maxResults,
      schema_json: useSchema ? schemaJson : null,
    });
    if (response.ok) {
      toast.success("Search scrape complete.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG.search.badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG.search.label}</h3>
          </div>
          <StatusBadge loading={loading} error={error} result={result} />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          label="Search prompt"
          placeholder="What do you want to search and extract?"
          examples={SCRAPER_CONFIG.search.examples}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">Max results</label>
            <span className="text-xs text-slate-500">{maxResults} pages</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={maxResults}
            onChange={(event) => setMaxResults(Number(event.target.value))}
            className="w-full"
          />
          <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-700">
            This graph searches the web first, then scrapes the top N results.
          </p>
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
        <RunButton loading={loading} disabled={!prompt}>
          Run Search Graph
        </RunButton>
      </form>

      <ResultPanel
        title="Search Graph Output"
        inputSummary={{ model: selectedModel, maxResults, prompt }}
        result={result?.result}
      />
    </div>
  );
}
