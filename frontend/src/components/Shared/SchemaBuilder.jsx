import Editor from "@monaco-editor/react";

const EXAMPLE_SCHEMA = `{
  "type": "object",
  "properties": {
    "title": { "type": "string", "description": "Page title" },
    "summary": { "type": "string", "description": "High-level summary" },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "value": { "type": "string" }
        },
        "required": ["name", "value"]
      }
    }
  },
  "required": ["title", "summary", "items"]
}`;

export function SchemaBuilder({
  enabled,
  value,
  onToggle,
  onChange,
  onValidityChange,
}) {
  function handleEditorChange(nextValue) {
    const resolved = nextValue || "";
    onChange(resolved);

    try {
      if (resolved.trim()) {
        JSON.parse(resolved);
      }
      onValidityChange(true);
    } catch {
      onValidityChange(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-700">Schema Builder</p>
          <p className="text-xs text-slate-500">
            Use JSON Schema when you want a predictable output shape.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggle(!enabled)}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            enabled
              ? "bg-ink text-white"
              : "border border-slate-200 bg-white/80 text-slate-600"
          }`}
        >
          {enabled ? "Custom Schema" : "Auto"}
        </button>
      </div>

      {enabled ? (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              onChange(EXAMPLE_SCHEMA);
              onValidityChange(true);
            }}
            className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700"
          >
            Load example schema
          </button>
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950">
            <Editor
              height="260px"
              defaultLanguage="json"
              theme="vs-dark"
              value={value}
              onChange={handleEditorChange}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                scrollBeyondLastLine: false,
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
