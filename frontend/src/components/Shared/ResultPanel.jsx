import Editor from "@monaco-editor/react";

import { extractImageUrls, prettifyResult } from "../../lib/utils";
import { ExportButtons } from "./ExportButtons";

export function ResultPanel({
  inputSummary,
  result,
  kind = "json",
  audioUrl,
  title = "Result",
}) {
  if (result == null) {
    return null;
  }

  const imageUrls = kind === "json" ? extractImageUrls(result) : [];

  return (
    <section className="panel grid gap-6 p-6 lg:grid-cols-[280px,1fr]">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Input Summary
          </p>
          <h3 className="mt-2 text-lg font-semibold text-ink">{title}</h3>
        </div>

        <div className="space-y-3 rounded-3xl bg-slate-50 p-4">
          {Object.entries(inputSummary || {}).map(([key, value]) => (
            <div key={key}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {key}
              </p>
              <p className="mt-1 break-words text-sm text-slate-700">
                {String(value)}
              </p>
            </div>
          ))}
        </div>

        {audioUrl ? (
          <audio controls className="w-full">
            <source src={`http://localhost:8000${audioUrl}`} type="audio/mpeg" />
          </audio>
        ) : null}

        {imageUrls.length ? (
          <div className="grid grid-cols-2 gap-3">
            {imageUrls.map((url) => (
              <img
                key={url}
                src={url}
                alt="Scraped preview"
                className="h-24 w-full rounded-2xl object-cover"
              />
            ))}
          </div>
        ) : null}

        <ExportButtons result={result} kind={kind} />
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950">
        <Editor
          height="420px"
          defaultLanguage={kind === "code" ? "python" : "json"}
          theme="vs-dark"
          value={prettifyResult(result, kind)}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
          }}
        />
      </div>
    </section>
  );
}
