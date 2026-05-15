import { useEffect, useState } from "react";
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

export function OmniScraper() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper("omni", SCRAPER_CONFIG.omni.endpoint);

  const [url, setUrl] = useState("");
  const [prompt, setPrompt] = useState("");
  const [describeImages, setDescribeImages] = useState(true);
  const [useSchema, setUseSchema] = useState(false);
  const [schemaJson, setSchemaJson] = useState("");
  const [schemaValid, setSchemaValid] = useState(true);

  useEffect(() => {
    if (!selectedModel.startsWith("openai/")) {
      setModel("openai/gpt-4o");
    }
  }, [selectedModel, setModel]);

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
      describe_images: describeImages,
      schema_json: useSchema ? schemaJson : null,
    });
    if (response.ok) {
      toast.success("Omni scrape complete.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG.omni.badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG.omni.label}</h3>
          </div>
          <StatusBadge loading={loading} error={error} result={result} />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Omni scraping uses ScrapeGraphAI&apos;s OpenAI-based image understanding path, so this view is limited to OpenAI models.
        </div>
        <UrlInput value={url} onChange={setUrl} />
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          examples={SCRAPER_CONFIG.omni.examples}
        />

        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-700">Describe images</p>
            <p className="text-xs text-slate-500">
              Include image interpretation in the final answer.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDescribeImages((value) => !value)}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              describeImages ? "bg-ink text-white" : "bg-white text-slate-700"
            }`}
          >
            {describeImages ? "On" : "Off"}
          </button>
        </div>

        <ModelSelector
          value={selectedModel}
          onChange={setModel}
          groups={modelGroups}
          openAiOnly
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
          Run Omni Scraper
        </RunButton>
      </form>

      <ResultPanel
        title="Omni Scraper Output"
        inputSummary={{ url, model: selectedModel, describeImages }}
        result={result?.result}
      />
    </div>
  );
}
