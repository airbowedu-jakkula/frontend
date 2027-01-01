import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api";
import { formatDate } from "../constants";

// Older servers return a bare list that includes sample guidance.
const starterTitles = new Set([
  "Interview waiver (Dropbox) for visa renewals",
  "Appointment wait times vary widely by consulate",
  "Complete the DS-160 carefully before booking",
  "B1/B2: be ready to show ties to your home country",
  "F1/F2: apply early for the fall intake",
  "H1B/H4: keep petition documents on hand"
]);

const catClass = (c) => "news-" + String(c || "general").toLowerCase().replace(/[^a-z0-9]/g, "");

export default function NewsFeed() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [filter, setFilter] = useState("General");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setFailed(false);
    apiFetch("/api/news?limit=100")
      .then(data => {
        const rows = Array.isArray(data) ? data : data?.items;
        if (!Array.isArray(rows)) throw new Error("Invalid news response");
        setItems(rows.filter(item => !starterTitles.has(item.title)));
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [retry]);

  const visible = useMemo(() => {
    if (filter === "General") return items;
    return items.filter((n) => n.category === filter || n.category === "General");
  }, [items, filter]);

  const categories = ["General", ...new Set(items.map(item => item.category).filter(c => c !== "General"))];

  return (
    <section className="section" id="news">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">Latest news</div>
          <h2>U.S. visa announcements</h2>
          <p>Visa guidance &middot; <a href="/guide/">View application steps and checklists &rarr;</a></p>
        </div>

        {categories.length > 1 && <div className="board-tabs">
          {categories.map((c) => (
            <button
              key={c}
              className={filter === c ? "board-tab on" : "board-tab"}
              onClick={() => { setFilter(c); setExpanded(false); }}
            >
              {c === "General" ? "All news" : c}
            </button>
          ))}
        </div>}

        {loading ? (
          <p className="muted" style={{ color: "var(--ink-soft)" }}>Loading…</p>
        ) : failed ? (
          <p role="alert">Unable to load announcements. <button type="button" onClick={() => setRetry(n => n + 1)}>Retry</button></p>
        ) : visible.length === 0 ? (
          <div className="empty-state">No announcements have been published yet.</div>
        ) : (
          <div className="news-grid">
            {(expanded ? visible : visible.slice(0, 6)).map((n) => (
              <article className={`news-card ${catClass(n.category)}`} key={n._id}>
                <div className="news-meta">
                  <span className="news-cat">{n.category}</span>
                  <span className="news-date">{formatDate(n.publishedAt)}</span>
                </div>
                <h3 className="news-title">{n.title}</h3>
                <p className="news-summary">{n.summary}</p>
                {n.body && <p className="news-body">{n.body}</p>}
                {n.url && (
                  <a className="news-link" href={n.url} target="_blank" rel="noopener noreferrer">
                    Read more{n.source ? ` · ${n.source}` : ""} →
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
        {visible.length > 6 && (
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show less" : "View older announcements"}
          </button>
        )}
      </div>
    </section>
  );
}
