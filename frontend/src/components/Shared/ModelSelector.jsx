export function ModelSelector({
  value,
  onChange,
  groups,
  label = "Model",
  openAiOnly = false,
}) {
  const filteredGroups = (groups || [])
    .map((group) => ({
      ...group,
      models: group.models.filter((model) =>
        openAiOnly ? model.value.startsWith("openai/") : true,
      ),
    }))
    .filter((group) => group.models.length > 0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-700">{label}</label>
        {openAiOnly ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            OpenAI only
          </span>
        ) : null}
      </div>
      <select
        className="field"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {filteredGroups.map((group) => (
          <optgroup key={group.provider} label={group.label}>
            {group.models.map((model) => (
              <option key={model.value} value={model.value}>
                {model.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
