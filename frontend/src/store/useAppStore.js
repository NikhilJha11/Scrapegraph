import { create } from "zustand";
import { SERVER_DEFAULT_API_KEY_SENTINEL } from "../lib/utils";

const API_KEY_STORAGE = "sgai-api-key";
const MODEL_STORAGE = "sgai-selected-model";
const TELEMETRY_STORAGE = "sgai-telemetry-enabled";

function safeStorageRead(key, fallback) {
  if (typeof window === "undefined") {
    return fallback;
  }
  return window.localStorage.getItem(key) ?? fallback;
}

const initialApiKey = safeStorageRead(API_KEY_STORAGE, SERVER_DEFAULT_API_KEY_SENTINEL);
const initialModel = safeStorageRead(MODEL_STORAGE, "openai/gpt-4o-mini");
const initialTelemetry = safeStorageRead(TELEMETRY_STORAGE, "false") === "true";

export const useAppStore = create((set) => ({
  apiKey: initialApiKey,
  selectedModel: initialModel,
  isKeySet: Boolean(initialApiKey),
  telemetryEnabled: initialTelemetry,
  keyModalOpen: !initialApiKey,
  modelGroups: [],
  results: {},
  loading: {},
  errors: {},

  setApiKey: (apiKey) => {
    window.localStorage.setItem(API_KEY_STORAGE, apiKey);
    set({ apiKey, isKeySet: Boolean(apiKey), keyModalOpen: false });
  },

  clearApiKey: () => {
    window.localStorage.removeItem(API_KEY_STORAGE);
    set({ apiKey: "", isKeySet: false, keyModalOpen: true });
  },

  setModel: (selectedModel) => {
    window.localStorage.setItem(MODEL_STORAGE, selectedModel);
    set({ selectedModel });
  },

  setTelemetryEnabled: (telemetryEnabled) => {
    window.localStorage.setItem(TELEMETRY_STORAGE, String(telemetryEnabled));
    set({ telemetryEnabled });
  },

  setKeyModalOpen: (keyModalOpen) => set({ keyModalOpen }),

  setModelGroups: (modelGroups) => set({ modelGroups }),

  setResult: (type, response) =>
    set((state) => ({
      results: {
        ...state.results,
        [type]: response,
      },
    })),

  setLoading: (type, value) =>
    set((state) => ({
      loading: {
        ...state.loading,
        [type]: value,
      },
    })),

  setError: (type, message) =>
    set((state) => ({
      errors: {
        ...state.errors,
        [type]: message,
      },
    })),

  clearResult: (type) =>
    set((state) => {
      const nextResults = { ...state.results };
      delete nextResults[type];
      return { results: nextResults };
    }),
}));
