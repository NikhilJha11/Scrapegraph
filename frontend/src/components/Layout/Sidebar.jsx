import { NavLink } from "react-router-dom";

import { SCRAPER_NAV } from "../../config/scrapers";

export function Sidebar() {
  return (
    <aside className="panel subtle-grid flex h-full flex-col gap-4 p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
          ScrapeGraphAI
        </p>
        <h1 className="mt-3 text-2xl font-bold text-ink">Control Room</h1>
        <p className="mt-2 text-sm text-slate-600">
          A browser-first dashboard for the full ScrapeGraphAI workflow.
        </p>
      </div>

      <nav className="mt-2 flex flex-1 flex-col gap-2">
        {SCRAPER_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.key}
              to={item.route}
              title={item.description}
              className={({ isActive }) =>
                `rounded-2xl border px-4 py-3 transition ${
                  isActive
                    ? "border-ink bg-ink text-white"
                    : "border-transparent bg-white/70 text-slate-700 hover:border-slate-200"
                }`
              }
            >
              {({ isActive }) => (
                <div className="flex items-start gap-3">
                  <Icon className={`mt-0.5 h-5 w-5 ${isActive ? "text-white" : "text-emerald-700"}`} />
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className={`mt-1 text-xs ${isActive ? "text-white/70" : "text-slate-500"}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
