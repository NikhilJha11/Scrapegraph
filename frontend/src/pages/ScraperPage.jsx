import { EventIntelligence } from "../components/Scrapers/EventIntelligence";
import { LiteScraper } from "../components/Scrapers/LiteScraper";
import { MultiScraper } from "../components/Scrapers/MultiScraper";
import { OmniScraper } from "../components/Scrapers/OmniScraper";
import { OmniSearch } from "../components/Scrapers/OmniSearch";
import { ScriptCreator } from "../components/Scrapers/ScriptCreator";
import { SearchScraper } from "../components/Scrapers/SearchScraper";
import { SmartScraper } from "../components/Scrapers/SmartScraper";
import { SettingsPage } from "../components/Settings/SettingsPage";

const PAGE_MAP = {
  smart: SmartScraper,
  multi: MultiScraper,
  search: SearchScraper,
  script: ScriptCreator,
  omni: OmniScraper,
  "omni-search": OmniSearch,
  "event-intel": EventIntelligence,
  lite: LiteScraper,
  settings: SettingsPage,
};

export function ScraperPage({ type }) {
  const Component = PAGE_MAP[type] || SmartScraper;
  return <Component />;
}
