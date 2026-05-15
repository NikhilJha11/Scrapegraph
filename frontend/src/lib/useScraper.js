import { runScraper, getApiErrorMessage } from "./api";
import { useAppStore } from "../store/useAppStore";

export function useScraper(type, endpoint) {
  const result = useAppStore((state) => state.results[type]);
  const loading = useAppStore((state) => state.loading[type]);
  const error = useAppStore((state) => state.errors[type]);
  const setResult = useAppStore((state) => state.setResult);
  const setLoading = useAppStore((state) => state.setLoading);
  const setError = useAppStore((state) => state.setError);
  const clearResult = useAppStore((state) => state.clearResult);

  async function execute(payload) {
    setLoading(type, true);
    setError(type, null);
    clearResult(type);

    try {
      const response = await runScraper(endpoint, payload);
      if (!response.success) {
        setError(type, response.error || "Unknown scrape failure.");
        return { ok: false, response };
      }

      setResult(type, response);
      return { ok: true, response };
    } catch (errorValue) {
      const message = getApiErrorMessage(errorValue);
      setError(type, message);
      return { ok: false, error: message };
    } finally {
      setLoading(type, false);
    }
  }

  return {
    result,
    loading,
    error,
    execute,
  };
}
