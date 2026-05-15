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
import { UrlInput } from "../Shared/UrlInput";

export function SmartScraper() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper("smart", SCRAPER_CONFIG.smart.endpoint);

  const [url, setUrl] = useState("");
  const [prompt, setPrompt] = useState("");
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
      url,
      prompt,
      api_key: apiKey,
      model: selectedModel,
      schema_json: useSchema ? schemaJson : null,
    });
    if (response.ok) {
      toast.success("Smart scrape complete.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG.smart.badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG.smart.label}</h3>
          </div>
          <StatusBadge loading={loading} error={error} result={result} />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <UrlInput value={url} onChange={setUrl} />
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          examples={SCRAPER_CONFIG.smart.examples}
        />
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
        <RunButton loading={loading} disabled={!url || !prompt}>
          Run Smart Scraper
        </RunButton>
      </form>

      <ResultPanel
        title="Smart Scraper Output"
        inputSummary={{ url, model: selectedModel, prompt }}
        result={result?.result}
      />
    </div>
  );
}
