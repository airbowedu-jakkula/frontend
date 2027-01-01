import { useEffect, useMemo, useRef, useState } from "react";
import { apiFetch, API_URL } from "../api";
import { reportedAt } from "./SlotTools";
import { UPDATE_CATEGORIES, VISA_TAGLINES } from "../constants";

const shotUrl = (id) => `${API_URL}/api/updates/${id}/screenshot`;

const RANGES = [
  { label: "Last 2 weeks", days: 14 },
  { label: "Last 30 days", days: 30 },
];

const catClass = (category) =>
  "cat-" + String(category || "").toLowerCase().replace(/[^a-z0-9]/g, "");

function ReportImage({ src, category, show, duplicate }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <div className="history-placeholder">Screenshot unavailable</div>;
  return <button className="history-shot" tabIndex={duplicate ? -1 : 0} onClick={() => show(src)}>
    <img src={src} alt={category + " slot screenshot"} loading="lazy" onError={() => setFailed(true)} />
  </button>;
}

export default function UpdatesBoard({ onCheck }) {
  const [tab, setTab] = useState("all"); // "all" | one of UPDATE_CATEGORIES
  const [days, setDays] = useState(14);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightbox, setLightbox] = useState(null);

  const rail = useRef(null);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [loop, setLoop] = useState(false);
  const count = updates.length;

  useEffect(() => {
    const el = rail.current;
    if (!el || count < 2) { setLoop(false); return; }
    const observer = new ResizeObserver(() => {
      const last = el.children[count - 1];
      if (last) setLoop(last.offsetLeft + last.offsetWidth > el.clientWidth + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [count]);

  useEffect(() => {
    const el = rail.current;
    if (!loop || paused || lightbox || count < 2 || !el) return;
    let frame, previous, fraction = 0;
    function advance(now) {
      const elapsed = Math.min(64, now - (previous ?? now));
      previous = now;
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight && !el.matches(":focus-within")) {
        fraction += elapsed * 0.045;
        if (fraction >= 1) {
          const width = el.children[count].offsetLeft;
          el.scrollLeft = (el.scrollLeft + Math.floor(fraction)) % width;
          fraction %= 1;
        }
      }
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [loop, paused, lightbox, count]);

  function move(direction) {
    const el = rail.current;
    const current = Math.round(el.scrollLeft / el.children[1].offsetLeft);
    el.scrollLeft = el.children[(current + direction + count) % count].offsetLeft;
  }

  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    setUpdates([]);
    async function load() {
      setLoading(true);
      setError("");
      try {
        const q = new URLSearchParams({ days: String(days) });
        if (tab !== "all") q.set("category", tab);
        const data = await apiFetch("/api/updates?" + q, { signal });
        if (!signal.aborted) setUpdates(Array.isArray(data) ? data.filter(row => UPDATE_CATEGORIES.includes(row.category)) : []);
      } catch (err) {
        if (!signal.aborted) setError(err.message);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
          timer = setTimeout(load, 90000);
        }
      }
    }
    load();
    return () => { clearTimeout(timer); controller.abort(); };
  }, [tab, days, revision]);

  useEffect(() => {
    if (!lightbox) return;
    const close = e => { if (e.key === "Escape") setLightbox(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [lightbox]);

  const counts = useMemo(() => {
    const c = { all: updates.length };
    UPDATE_CATEGORIES.forEach((g) => (c[g] = updates.filter((u) => u.category === g).length));
    return c;
  }, [updates]);

  const label = tab === "all" ? "all categories" : tab;

  return (
    <section className="section" id="updates">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">Slot updates</div>
          <h2>Appointment history</h2>
          <p>
            The latest appointment slots our team has spotted opening up, grouped by visa category.
            New to the process? See the <a href="/guide/">Process guide</a>.
          </p>
        </div>

        <div className="board-tabs">
          <button className={tab === "all" ? "board-tab on" : "board-tab"} onClick={() => setTab("all")}>
            All
          </button>
          {UPDATE_CATEGORIES.map((g) => (
            <button
              key={g}
              className={tab === g ? "board-tab on" : "board-tab"}
              onClick={() => setTab(g)}
            >
              {g}
              {tab === "all" && counts[g] > 0 && <span className="n">{counts[g]}</span>}
            </button>
          ))}
        </div>
        <div className="visa-tagline" aria-live="polite">{VISA_TAGLINES[tab]}</div>

        <div className="board-toolbar">
          <select aria-label="Report period" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {RANGES.map((r) => (
              <option key={r.days} value={r.days}>
                {r.label}
              </option>
            ))}
          </select>
          <span className="muted">
            {loading ? "Loading…" : `${updates.length} update${updates.length === 1 ? "" : "s"} · ${label}`}
          </span>
          {loop && count > 1 && <div className="history-controls">
            <button aria-label="Previous report" onClick={() => move(-1)}>&larr;</button>
            <button onClick={() => setPaused(value => !value)}>{paused ? "Play" : "Pause"}</button>
            <button aria-label="Next report" onClick={() => move(1)}>&rarr;</button>
          </div>}
          <button className="ghost sm" onClick={() => { setRevision(n => n + 1); onCheck?.(tab === "all" ? "" : tab, ""); }} disabled={loading} style={{ marginLeft: "auto" }}>
            Refresh
          </button>
        </div>

        {error && <p className="form-msg err">{error}</p>}

        {!error && !loading && updates.length === 0 ? (
          <div className="empty-state">
            No {tab !== "all" ? tab + " " : ""}updates in this window yet. Check back soon or{" "}
            <a href="/#/contact">get in touch</a> to be notified.
          </div>
        ) : (
          <div className="history-rail" ref={rail} aria-label="Appointment history" role="region"
            onTouchStart={() => setPaused(true)}>
            {(loop ? updates.concat(updates.slice(0, 4)) : updates).map((u, index) => (
              <article className={`update-card ${catClass(u.category)}`} key={u._id + "-" + (index >= count)} aria-hidden={index >= count}>
                <ReportImage src={u.screenshotUrl || (u.hasScreenshot && shotUrl(u._id))}
                  category={u.category} show={setLightbox} duplicate={index >= count} />
                <div className="body">
                  <span className="cat-badge">{u.category}</span>
                  {u.date && <div className="date-line">{u.date}</div>}
                  {u.location && (
                    <div className="row">
                      <span className="k">Location: </span>
                      {u.location}
                    </div>
                  )}
                  {u.count && (
                    <div className="row">
                      <span className="k">Slots: </span>
                      {u.count}
                    </div>
                  )}
                  {u.totalDates && u.totalDates !== "0" && (
                    <div className="row">
                      <span className="k">Dates Open: </span>
                      {u.totalDates}
                    </div>
                  )}
                  {u.note && (
                    <div className="row">
                      <span className="k">Note: </span>
                      {u.note}
                    </div>
                  )}
                  <div className="stamp">Updated {reportedAt(u.capturedAt)}</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <div className="lightbox-content image-lightbox" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close-btn"
              onClick={() => setLightbox(null)}
              aria-label="Close"
              title="Close (Esc)"
            >
              ✕
            </button>
            <img src={lightbox} alt="slot screenshot full size" />
          </div>
        </div>
      )}
    </section>
  );
}
