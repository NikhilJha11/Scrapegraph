import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import { SCRAPER_CONFIG } from "../../config/scrapers";
import {
  getApiErrorMessage,
  processEventCsv,
  scrapeEventWebsite,
  sendEventWebhook,
} from "../../lib/api";
import { useAppStore } from "../../store/useAppStore";
import { ModelSelector } from "../Shared/ModelSelector";
import { ResultPanel } from "../Shared/ResultPanel";
import { RunButton } from "../Shared/RunButton";
import { StatusBadge } from "../Shared/StatusBadge";
import { UrlInput } from "../Shared/UrlInput";

const MODE_CSV = "csv";
const MODE_SCRAPE = "scrape";

const WEBHOOK_STORAGE_KEY = "sgai-event-intel-webhook-url";

function readStoredWebhook() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(WEBHOOK_STORAGE_KEY) || "";
}

export function EventIntelligence() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setModel = useAppStore((state) => state.setModel);

  const [hasData, setHasData] = useState(null);
  const [mode, setMode] = useState(MODE_CSV);
  const [csvFile, setCsvFile] = useState(null);
  const [csvText, setCsvText] = useState("");
  const [url, setUrl] = useState("");
  const [enrichDomains, setEnrichDomains] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState(readStoredWebhook());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pipelineResult, setPipelineResult] = useState(null);
  const [pipelineMeta, setPipelineMeta] = useState(null);

  const [webhookLoading, setWebhookLoading] = useState(false);
  const [webhookResult, setWebhookResult] = useState(null);

  const previewRows = pipelineResult?.filtered || [];
  const finalPayload = pipelineResult?.webhook_payload || [];
  const hasFinalPayload = finalPayload.length > 0;

  const inputSummary = useMemo(() => {
    if (!pipelineMeta) return {};
    return {
      mode: pipelineMeta.mode,
      input_count: pipelineMeta.input_count ?? 0,
      excluded: pipelineMeta.excluded_count ?? 0,
      unique_accounts: finalPayload.length,
      model: selectedModel,
    };
  }, [pipelineMeta, finalPayload, selectedModel]);

  function persistWebhook(next) {
    setWebhookUrl(next);
    if (typeof window !== "undefined") {
      if (next) {
        window.localStorage.setItem(WEBHOOK_STORAGE_KEY, next);
      } else {
        window.localStorage.removeItem(WEBHOOK_STORAGE_KEY);
      }
    }
  }

  async function handleCsvUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    try {
      const text = await file.text();
      setCsvText(text);
    } catch (readErr) {
      toast.error("Could not read CSV file.");
      setCsvFile(null);
      setCsvText("");
    }
  }

  function resetPipeline() {
    setPipelineResult(null);
    setPipelineMeta(null);
    setWebhookResult(null);
    setError(null);
  }

  async function runCsvFlow(eventArg) {
    eventArg?.preventDefault();
    if (!csvText.trim()) {
      toast.error("Upload a CSV file first.");
      return;
    }
    resetPipeline();
    setLoading(true);
    try {
      const response = await processEventCsv({
        csv_text: csvText,
        api_key: apiKey,
        model: selectedModel,
        enrich_domains: enrichDomains,
      });
      if (!response.success) {
        setError(response.error || "CSV processing failed.");
        return;
      }
      setPipelineResult(response.result);
      setPipelineMeta({ mode: "CSV", input_count: response.result.input_count, excluded_count: response.result.excluded_count });
      toast.success(`Processed ${response.result.input_count} rows → ${response.result.webhook_payload.length} accounts.`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function runScrapeFlow(eventArg) {
    eventArg?.preventDefault();
    if (!url) {
      toast.error("Enter a website URL.");
      return;
    }
    resetPipeline();
    setLoading(true);
    try {
      const response = await scrapeEventWebsite({
        url,
        api_key: apiKey,
        model: selectedModel,
        enrich_domains: enrichDomains,
      });
      if (!response.success) {
        setError(response.error || "Website scrape failed.");
        return;
      }
      setPipelineResult(response.result);
      setPipelineMeta({
        mode: "Website",
        input_count: response.result.scraped_count ?? response.result.input_count,
        excluded_count: response.result.excluded_count,
      });
      toast.success(`Scraped ${response.result.scraped_count ?? 0} rows → ${response.result.webhook_payload.length} accounts.`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSendWebhook() {
    if (!hasFinalPayload) return;
    setWebhookLoading(true);
    setWebhookResult(null);
    try {
      const response = await sendEventWebhook({
        payload: finalPayload,
        webhook_url: webhookUrl || null,
      });
      setWebhookResult(response.result);
      if (response.success) {
        toast.success(`Delivered ${finalPayload.length} accounts to webhook.`);
      } else {
        toast.error(response.error || "Webhook delivery failed.");
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setWebhookLoading(false);
    }
  }

  const dataDecision = (
    <section className="panel space-y-4 p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Step 1
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">
          Do you already have attendee / contact data?
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          We will classify titles, dedupe by company, enrich domains, and POST the final account list to your webhook.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setHasData(true);
            setMode(MODE_CSV);
          }}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-ink hover:shadow"
        >
          <p className="text-sm font-semibold text-ink">Yes → Upload CSV</p>
          <p className="mt-1 text-xs text-slate-500">
            Bring your own list of attendees. Headers are auto-mapped.
          </p>
        </button>
        <button
          type="button"
          onClick={() => {
            setHasData(false);
            setMode(MODE_SCRAPE);
          }}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-ink hover:shadow"
        >
          <p className="text-sm font-semibold text-ink">No → Scrape website</p>
          <p className="mt-1 text-xs text-slate-500">
            Point us at an event page, sponsor list, or speaker directory.
          </p>
        </button>
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              {SCRAPER_CONFIG["event-intel"].badge}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink">
              {SCRAPER_CONFIG["event-intel"].label}
            </h3>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {SCRAPER_CONFIG["event-intel"].description}
            </p>
          </div>
          <StatusBadge loading={loading} error={error} result={pipelineResult ? { success: true } : null} />
        </div>
      </section>

      {hasData === null ? dataDecision : null}

      {hasData !== null ? (
        <section className="panel space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1 text-sm">
              <button
                type="button"
                onClick={() => setMode(MODE_CSV)}
                className={`rounded-xl px-3 py-1.5 font-semibold transition ${
                  mode === MODE_CSV ? "bg-white text-ink shadow" : "text-slate-500"
                }`}
              >
                CSV Upload
              </button>
              <button
                type="button"
                onClick={() => setMode(MODE_SCRAPE)}
                className={`rounded-xl px-3 py-1.5 font-semibold transition ${
                  mode === MODE_SCRAPE ? "bg-white text-ink shadow" : "text-slate-500"
                }`}
              >
                Scrape Website
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setHasData(null);
                resetPipeline();
              }}
              className="text-xs font-semibold text-slate-500 underline-offset-2 hover:underline"
            >
              Start over
            </button>
          </div>

          {mode === MODE_CSV ? (
            <form onSubmit={runCsvFlow} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Attendee CSV
                </label>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvUpload}
                  className="field cursor-pointer file:mr-3 file:rounded-xl file:border-0 file:bg-ink file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                />
                {csvFile ? (
                  <p className="text-xs text-slate-500">
                    {csvFile.name} — {Math.round(csvFile.size / 1024)} KB
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Expected columns (any naming): Name, Title, Company, Domain, LinkedIn, Email…
                  </p>
                )}
              </div>

              <ModelSelector
                value={selectedModel}
                onChange={setModel}
                groups={modelGroups}
              />

              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={enrichDomains}
                  onChange={(e) => setEnrichDomains(e.target.checked)}
                />
                Enrich missing domains via LLM lookup
              </label>

              {error ? (
                <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              ) : null}

              <RunButton loading={loading} disabled={!csvText.trim()}>
                Process CSV
              </RunButton>
            </form>
          ) : (
            <form onSubmit={runScrapeFlow} className="space-y-5">
              <UrlInput
                value={url}
                onChange={setUrl}
                label="Event / Attendee Page URL"
                helperText="Speaker pages, sponsor pages, exhibitor lists, attendee directories — all welcome."
              />

              <ModelSelector
                value={selectedModel}
                onChange={setModel}
                groups={modelGroups}
              />

              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={enrichDomains}
                  onChange={(e) => setEnrichDomains(e.target.checked)}
                />
                Enrich missing domains via LLM lookup
              </label>

              {error ? (
                <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              ) : null}

              <RunButton loading={loading} disabled={!url}>
                Scrape & Process
              </RunButton>
            </form>
          )}
        </section>
      ) : null}

      {previewRows.length ? (
        <section className="panel space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Classified & deduplicated
              </p>
              <h3 className="mt-1 text-lg font-bold text-ink">
                {previewRows.length} unique account{previewRows.length === 1 ? "" : "s"} after filtering
              </h3>
              <p className="text-xs text-slate-500">
                {pipelineMeta?.input_count ?? 0} input rows · {pipelineMeta?.excluded_count ?? 0} excluded by persona filter
              </p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Account Name</th>
                  <th className="px-3 py-2">Domain</th>
                  <th className="px-3 py-2">Persona</th>
                  <th className="px-3 py-2">Title (representative)</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.slice(0, 50).map((row, idx) => (
                  <tr key={`${row["Account Name"]}-${idx}`} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-semibold text-ink">{row["Account Name"] || "—"}</td>
                    <td className="px-3 py-2 text-slate-600">{row["Domain"] || "—"}</td>
                    <td className="px-3 py-2 text-slate-600">{row["Persona"] || "—"}</td>
                    <td className="px-3 py-2 text-slate-600">{row["Title"] || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {previewRows.length > 50 ? (
              <p className="px-3 py-2 text-xs text-slate-500">
                Showing first 50 of {previewRows.length}. Full payload below.
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {hasFinalPayload ? (
        <section className="panel space-y-4 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Webhook Delivery
            </p>
            <h3 className="mt-1 text-lg font-bold text-ink">
              POST {finalPayload.length} accounts to your webhook
            </h3>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">
              Webhook URL (leave blank to use EVENT_INTEL_WEBHOOK_URL on server)
            </label>
            <input
              className="field"
              value={webhookUrl}
              onChange={(e) => persistWebhook(e.target.value)}
              placeholder="https://your-service.example.com/hooks/event-intel"
            />
          </div>

          <button
            type="button"
            onClick={handleSendWebhook}
            disabled={webhookLoading}
            className="inline-flex items-center justify-center rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {webhookLoading ? "Delivering..." : "Send to Webhook"}
          </button>

          {webhookResult ? (
            <div
              className={`rounded-2xl px-4 py-3 text-sm ${
                webhookResult.success
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              <p className="font-semibold">
                {webhookResult.success ? "Delivered" : "Failed"} ·{" "}
                {webhookResult.attempts} attempt
                {webhookResult.attempts === 1 ? "" : "s"} · status{" "}
                {webhookResult.status_code ?? "n/a"}
              </p>
              {webhookResult.url ? (
                <p className="mt-1 break-all text-xs">URL: {webhookResult.url}</p>
              ) : null}
              {webhookResult.error ? (
                <p className="mt-1 text-xs">{webhookResult.error}</p>
              ) : null}
              {webhookResult.response_preview ? (
                <p className="mt-1 text-xs">
                  Response: {webhookResult.response_preview}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {hasFinalPayload ? (
        <ResultPanel
          title="Final Webhook Payload"
          inputSummary={inputSummary}
          result={finalPayload}
        />
      ) : null}
    </div>
  );
}
