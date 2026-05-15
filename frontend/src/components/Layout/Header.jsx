import { useLocation } from "react-router-dom";

import { SCRAPER_CONFIG } from "../../config/scrapers";
import { useAppStore } from "../../store/useAppStore";
import { isOllamaModel, maskKey } from "../../lib/utils";

export function Header() {
  const location = useLocation();
  const apiKey = useAppStore((state) => state.apiKey);
  const selectedModel = useAppStore((state) => state.selectedModel);
  const setKeyModalOpen = useAppStore((state) => state.setKeyModalOpen);

  const current = Object.values(SCRAPER_CONFIG).find(
    (item) => item.route === location.pathname,
  ) || SCRAPER_CONFIG.smart;

  return (
    <header className="panel flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
          Active View
        </p>
        <h2 className="mt-2 text-2xl font-bold text-ink">{current.label}</h2>
        <p className="mt-2 text-sm text-slate-600">{current.description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-2xl bg-slate-50 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Key Status
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {isOllamaModel(selectedModel) ? "Local Ollama" : maskKey(apiKey)}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Model
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-700">{selectedModel}</p>
        </div>

        <button
          type="button"
          onClick={() => setKeyModalOpen(true)}
          className="rounded-2xl bg-ember px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-500"
        >
          Change Key
        </button>
      </div>
    </header>
  );
}
