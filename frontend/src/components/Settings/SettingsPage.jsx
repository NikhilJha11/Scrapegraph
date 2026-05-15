import { useMemo } from "react";

import { maskKey } from "../../lib/utils";
import { useAppStore } from "../../store/useAppStore";
import { ModelSelector } from "../Shared/ModelSelector";

export function SettingsPage() {
  const apiKey = useAppStore((state) => state.apiKey);
  const modelGroups = useAppStore((state) => state.modelGroups);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const telemetryEnabled = useAppStore((state) => state.telemetryEnabled);
  const setModel = useAppStore((state) => state.setModel);
  const setTelemetryEnabled = useAppStore((state) => state.setTelemetryEnabled);
  const setKeyModalOpen = useAppStore((state) => state.setKeyModalOpen);
  const clearApiKey = useAppStore((state) => state.clearApiKey);

  const versionLabel = useMemo(() => "ScrapeGraphAI UI v0.1.0", []);

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Settings
        </p>
        <h3 className="mt-2 text-2xl font-bold text-ink">Workspace preferences</h3>
      </section>

      <section className="panel space-y-6 p-6">
        <div className="space-y-3">
          <h4 className="text-lg font-semibold text-ink">API Key</h4>
          <p className="text-sm text-slate-600">Current key: {maskKey(apiKey)}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setKeyModalOpen(true)}
              className="rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white"
            >
              Change Key
            </button>
            <button
              type="button"
              onClick={clearApiKey}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
            >
              Clear Key
            </button>
          </div>
        </div>

        <ModelSelector
          value={selectedModel}
          onChange={setModel}
          groups={modelGroups}
          label="Default model"
        />

        <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-700">Telemetry</h4>
            <p className="text-xs text-slate-500">
              Controls the ScrapeGraphAI telemetry flag sent with each backend request.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTelemetryEnabled(!telemetryEnabled)}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              telemetryEnabled ? "bg-ink text-white" : "bg-white text-slate-700"
            }`}
          >
            {telemetryEnabled ? "Enabled" : "Disabled"}
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white/70 p-4">
          <h4 className="text-sm font-semibold text-slate-700">About</h4>
          <p className="mt-2 text-sm text-slate-600">{versionLabel}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <a
              href="https://github.com/ScrapeGraphAI/Scrapegraph-ai"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-emerald-700"
            >
              GitHub repository
            </a>
            <a
              href="https://docs.scrapegraphai.com/introduction"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-emerald-700"
            >
              Official docs
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
