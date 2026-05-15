import { convertToCsv, downloadTextFile } from "../../lib/utils";

export function ExportButtons({ result, kind = "json" }) {
  if (result == null) {
    return null;
  }

  const isTextLike = typeof result === "string" || kind === "code";

  function handleCopy() {
    const text =
      typeof result === "string" ? result : JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700"
      >
        Copy
      </button>
      <button
        type="button"
        onClick={() =>
          downloadTextFile(
            kind === "code" ? "result.py" : "result.json",
            typeof result === "string" ? result : JSON.stringify(result, null, 2),
            "application/json;charset=utf-8",
          )
        }
        className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700"
      >
        Export JSON
      </button>
      {!isTextLike ? (
        <button
          type="button"
          onClick={() => downloadTextFile("result.csv", convertToCsv(result), "text/csv;charset=utf-8")}
          className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700"
        >
          Export CSV
        </button>
      ) : null}
    </div>
  );
}
