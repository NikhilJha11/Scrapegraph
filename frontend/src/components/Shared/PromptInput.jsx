export function PromptInput({
  value,
  onChange,
  examples = [],
  label = "Prompt",
  placeholder = "Describe what you want to extract in plain English...",
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-slate-700">{label}</label>
        <span className="text-xs text-slate-500">{value.length} chars</span>
      </div>
      <textarea
        className="field min-h-[112px] resize-y"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {examples.length ? (
        <div className="flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => onChange(example)}
              className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700"
            >
              Use example
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
