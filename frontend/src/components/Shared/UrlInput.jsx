export function UrlInput({
  value,
  onChange,
  label = "URL",
  placeholder = "https://example.com",
  helperText,
}) {
  let isValid = false;
  try {
    if (value) {
      new URL(value);
      isValid = true;
    }
  } catch {
    isValid = false;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-700">{label}</label>
        {value ? (
          <span
            className={`text-xs font-semibold ${isValid ? "text-emerald-600" : "text-rose-600"}`}
          >
            {isValid ? "Valid URL" : "Invalid URL"}
          </span>
        ) : null}
      </div>
      <input
        className={`field ${value && !isValid ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100" : ""}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {helperText ? <p className="text-xs text-slate-500">{helperText}</p> : null}
    </div>
  );
}
