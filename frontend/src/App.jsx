import { useEffect } from "react";
import toast from "react-hot-toast";
import { Navigate, Route, Routes } from "react-router-dom";

import { fetchModels, getApiErrorMessage } from "./lib/api";
import { Layout } from "./components/Layout/Layout";
import { ApiKeyModal } from "./components/KeySetup/ApiKeyModal";
import { ScraperPage } from "./pages/ScraperPage";
import { useAppStore } from "./store/useAppStore";

const FALLBACK_MODELS = [
  {
    label: "OpenAI",
    provider: "openai",
    models: [
      { label: "gpt-4o-mini", value: "openai/gpt-4o-mini" },
      { label: "gpt-4o", value: "openai/gpt-4o" },
    ],
  },
];

export default function App() {
  const modelGroups = useAppStore((state) => state.modelGroups);
  const setModelGroups = useAppStore((state) => state.setModelGroups);
  const keyModalOpen = useAppStore((state) => state.keyModalOpen);
  const isKeySet = useAppStore((state) => state.isKeySet);

  useEffect(() => {
    async function loadModels() {
      try {
        const response = await fetchModels();
        setModelGroups(response.models || FALLBACK_MODELS);
      } catch (error) {
        setModelGroups(FALLBACK_MODELS);
        toast.error(getApiErrorMessage(error));
      }
    }

    loadModels();
  }, [setModelGroups]);

  const shouldShowKeyModal = !isKeySet || keyModalOpen;

  return (
    <>
      <ApiKeyModal open={shouldShowKeyModal} />
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/smart" replace />} />
          <Route path="/smart" element={<ScraperPage type="smart" />} />
          <Route path="/multi" element={<ScraperPage type="multi" />} />
          <Route path="/search" element={<ScraperPage type="search" />} />
          <Route path="/script" element={<ScraperPage type="script" />} />
          <Route path="/omni" element={<ScraperPage type="omni" />} />
          <Route path="/omni-search" element={<ScraperPage type="omni-search" />} />
          <Route path="/event-intel" element={<ScraperPage type="event-intel" />} />
          <Route path="/lite" element={<ScraperPage type="lite" />} />
          <Route path="/settings" element={<ScraperPage type="settings" />} />
        </Routes>
      </Layout>
    </>
  );
}
