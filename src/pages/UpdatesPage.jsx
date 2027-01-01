import CityHistory from "../components/CityHistory";
﻿import { UPDATE_CATEGORIES } from "../constants";
import { useState } from "react";
import { availability } from "../data/availability.mjs";
import { AvailabilityLinks } from "./AvailabilityPage";
import IssuanceTrends from "../components/IssuanceTrends";
import PageShell from "../components/PageShell.jsx";
import UpdatesBoard from "../components/UpdatesBoard.jsx";
import CategoryAvailabilityOverview from "../components/CategoryAvailabilityOverview.jsx";
import CommunityChannelsWidget from "../components/CommunityChannelsWidget.jsx";

// Filters live in the address (/updates/?visa=b1-b2&city=hyderabad) so a view can be shared or reloaded.
function fromAddress(param, field) {
  const slug = new URLSearchParams(location.search).get(param);
  return availability.find(page => page[field] && page.slug === slug)?.[field];
}

export default function UpdatesPage({ analytics }) {
  const [category, selectCategory] = useState(() => fromAddress("visa", "category") || "");
  const [city, selectCity] = useState(() => fromAddress("city", "city") || "");
  function showInAddress(visa, place) {
    const url = new URL(location.href);
    for (const [param, name] of [["visa", visa], ["city", place]]) {
      const slug = availability.find(page => page.name === name)?.slug;
      if (slug) url.searchParams.set(param, slug);
      else url.searchParams.delete(param);
    }
    history.replaceState(history.state, "", url);
  }
  const setCategory = value => { selectCategory(value); showInAddress(value, city); };
  const setCity = value => { selectCity(value); showInAddress(category, value); };
  const [prompt, setPrompt] = useState(null);
  const onCheck = (visa, place) => setPrompt({ visa, place });
  const observations = <CategoryAvailabilityOverview {...{ category, setCategory, city, setCity, analytics, onCheck }} />;
  return (
    <PageShell appointment={{ category, city, prompt }} label="Appointment tracker · India" title={analytics ? "Visa Analytics" : "U.S. visa slot updates"}
      summary={analytics ? "Compare official visa issuances and explore recent appointment reports in India." : `Compare reported openings for ${UPDATE_CATEGORIES.join(", ")} across India. Confirm availability on the official portal before booking.`}>
      <div className="page-width">
        <nav className="slot-views" aria-label="Slot updates">
          <a href="#/updates" aria-current={!analytics ? "page" : undefined}>Latest Slots</a>
          <a href="#/updates/analytics" aria-current={analytics ? "page" : undefined}>Visa Analytics</a>
        </nav>
        {analytics ? <IssuanceTrends>{observations}</IssuanceTrends> : observations}
        <h2>Slot pages by visa and city</h2>
        <AvailabilityLinks />
        <details className="channel-drawer">
          <summary>Join free WhatsApp and Telegram communities</summary>
          <CommunityChannelsWidget />
        </details>
      </div>
      {!analytics && (city ? <div className="page-width"><CityHistory key={city} city={city} /></div> : <UpdatesBoard onCheck={onCheck} />)}
      <div className="page-width updates-feedback">
        <a href="#/stories">Read success stories →</a>
        <strong>Were these updates helpful?</strong>
        <a href="#/feedback">Share feedback →</a>
      </div>
    </PageShell>
  );
}