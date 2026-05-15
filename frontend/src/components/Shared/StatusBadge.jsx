export function StatusBadge({ loading, error, result }) {
  const state = loading ? "running" : error ? "error" : result ? "done" : "idle";

  const styles = {
    idle: "bg-slate-100 text-slate-600",
    running: "bg-sky-100 text-sky-700",
    done: "bg-emerald-100 text-emerald-700",
    error: "bg-rose-100 text-rose-700",
  };

  const labels = {
    idle: "Idle",
    running: "Running",
    done: "Done",
    error: "Error",
  };

  return (
    <div className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${styles[state]}`}>
      <span>{labels[state]}</span>
      {result?.duration_ms ? <span>{result.duration_ms} ms</span> : null}
    </div>
  );
}
