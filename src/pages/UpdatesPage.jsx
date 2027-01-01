import { UPDATE_CATEGORIES } from "../constants";
import { useState } from "react";
import IssuanceTrends from "../components/IssuanceTrends";
import PageShell from "../components/PageShell.jsx";
import UpdatesBoard from "../components/UpdatesBoard.jsx";
import CategoryAvailabilityOverview from "../components/CategoryAvailabilityOverview.jsx";
import CommunityChannelsWidget from "../components/CommunityChannelsWidget.jsx";

export default function UpdatesPage({ analytics }) {
  const [category, setCategory] = useState(UPDATE_CATEGORIES[0]);
  const [city, setCity] = useState("");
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
        <details className="channel-drawer">
          <summary>Join free WhatsApp and Telegram communities</summary>
          <CommunityChannelsWidget />
        </details>
      </div>
      {!analytics && <UpdatesBoard onCheck={onCheck} />}
      <div className="page-width updates-feedback">
        <a href="#/stories">Read success stories →</a>
        <strong>Were these updates helpful?</strong>
        <a href="#/feedback">Share feedback →</a>
      </div>
    </PageShell>
  );
}