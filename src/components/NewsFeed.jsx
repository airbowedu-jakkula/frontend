import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api";
import { formatDateTime, formatDate } from "../constants";

const catClass = (c) => "news-" + String(c || "general").toLowerCase().replace(/[^a-z0-9]/g, "");

export default function NewsFeed() {
  const [items, setItems] = useState([]);
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("General");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch("/api/news?limit=100&feed=1")
      .then(({ items, checks }) => { setItems(items || []); setChecks(checks || []); })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => {
    if (filter === "General") return items;
    return items.filter((n) => n.category === filter || n.category === "General");
  }, [items, filter]);

  const latest = checks.filter(c => c.success).map(c => c.success).sort().pop();
  const categories = ["General", ...new Set(items.map(item => item.category).filter(c => c !== "General"))];

  return (
    <section className="section" id="news">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">Latest news</div>
          <h2>U.S. visa announcements</h2>
          <p>Weekly checks on Mondays at 9 am IST. Dates on articles are publication dates.</p>
          {latest && <p>Last successful source check ? {formatDateTime(latest)}</p>}
          {checks.length > 0 && <details>
            <summary>Source status{checks.some(c => c.failed) ? " ? Some checks failed" : ""}</summary>
            {checks.map(c => <p key={c._id}>{c._id} ? {c.failed ? "Check failed" : "Checked"} ? {formatDateTime(c.attempted)}</p>)}
          </details>}
          <p>Visa guidance ? <a href="/guide/">View application steps and checklists ?</a></p>
        </div>

        <div className="board-tabs">
          {categories.map((c) => (
            <button
              key={c}
              className={filter === c ? "board-tab on" : "board-tab"}
              onClick={() => { setFilter(c); setExpanded(false); }}
            >
              {c === "General" ? "All news" : c}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="muted" style={{ color: "var(--ink-soft)" }}>Loading…</p>
        ) : visible.length === 0 ? (
          <div className="empty-state">No news in this category yet.</div>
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
