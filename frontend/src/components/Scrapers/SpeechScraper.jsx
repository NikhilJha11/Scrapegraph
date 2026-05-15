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
import { UrlInput } from "../Shared/UrlInput";

export function SpeechScraper() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);
  const { result, loading, error, execute } = useScraper("speech", SCRAPER_CONFIG.speech.endpoint);

  const [url, setUrl] = useState("");
  const [prompt, setPrompt] = useState("");
  const [voice, setVoice] = useState("alloy");

  useEffect(() => {
    if (!selectedModel.startsWith("openai/")) {
      setModel("openai/gpt-4o");
    }
  }, [selectedModel, setModel]);

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await execute({
      url,
      prompt,
      api_key: apiKey,
      model: selectedModel,
      voice,
    });
    if (response.ok) {
      toast.success("Speech summary ready.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG.speech.badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">{SCRAPER_CONFIG.speech.label}</h3>
          </div>
          <StatusBadge loading={loading} error={error} result={result} />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel space-y-6 p-6">
        <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Speech output uses OpenAI TTS in the current ScrapeGraphAI graph, so this page is limited to OpenAI models.
        </div>
        <UrlInput value={url} onChange={setUrl} />
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          examples={SCRAPER_CONFIG.speech.examples}
        />

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Voice</label>
          <select
            className="field"
            value={voice}
            onChange={(event) => setVoice(event.target.value)}
          >
            <option value="alloy">alloy</option>
            <option value="echo">echo</option>
            <option value="fable">fable</option>
            <option value="onyx">onyx</option>
            <option value="nova">nova</option>
            <option value="shimmer">shimmer</option>
          </select>
        </div>

        <ModelSelector
          value={selectedModel}
          onChange={setModel}
          groups={modelGroups}
          openAiOnly
        />
        {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        <RunButton loading={loading} disabled={!url || !prompt}>
          Run Speech Graph
        </RunButton>
      </form>

      <ResultPanel
        title="Speech Graph Output"
        inputSummary={{ url, model: selectedModel, voice }}
        result={result?.result}
        audioUrl={result?.result?.audio_url}
      />
    </div>
  );
}
