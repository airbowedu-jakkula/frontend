import LastSeenReport from "./LastSeenReport";
﻿import { useEffect, useRef, useState } from "react";
import OpeningHistory from "./OpeningHistory";
import { Trend, EarliestCard, reportedAt } from "./SlotTools";
import useSlotReports, { prepareRows } from "../useSlotReports";
import { APPOINTMENT_CITIES as cities, UPDATE_CATEGORIES, VISA_TAGLINES } from "../constants";


const timestamp = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric",
  hour: "numeric", minute: "2-digit", hour12: true,
});

export function Screenshot({ row, close }) {
  const dialog = useRef(null);
  const [error, setError] = useState(false);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={dialog} className="report-dialog" aria-label="Appointment screenshot"
      onCancel={close} onClick={e => { if (e.target === dialog.current) close(); }}>
      <div className="report-heading">
        <strong>{row.location} · {row.earliestDate}</strong>
        <button type="button" onClick={close}>Close</button>
      </div>
      {error ? <p>Screenshot unavailable. Try again later.</p> :
        <div className="report-image">
          <button aria-label="Zoom screenshot" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            <img src={row.url} onError={() => setError(true)} alt={"Appointment report for " + row.location} />
          </button>
        </div>}
    </dialog>
  );
}

export default function CategoryAvailabilityOverview({ category, setCategory, city, setCity, analytics, onCheck }) {
  const [kind, setKind] = useState("");
  const [sort, setSort] = useState("recent");
  const [photo, setPhoto] = useState(null);
  const { result, error, busy, refresh } = useSlotReports(15000, !analytics);
  const [revision, setRevision] = useState(0);

  // An empty category means all visas.
  const rows = (category ? [category] : UPDATE_CATEGORIES).flatMap(code =>
    prepareRows(result?.data[code] || []).map(row => ({ ...row, code }))).filter(row =>
    (!city || row.location.includes(city.toUpperCase())) && (!kind || kind === row.kind));
  const centres = new Set(rows.map(row => row.location)).size;
  const lastSeen = Math.max(...rows.map(row => row.seen));
  const earliest = rows.reduce((best, row) => {
    const date = Date.parse(row.earliestDate);
    if (!Number.isFinite(date)) return best;
    if (!best) return row;
    const previous = Date.parse(best.earliestDate);
    return date < previous || (date === previous && row.seen > best.seen) ? row : best;
  }, null);
  rows.sort((a, b) => {
    if (sort === "city") return a.location.localeCompare(b.location);
    if (sort === "date") return Date.parse(a.earliestDate) - Date.parse(b.earliestDate);
    if (sort === "slots") return Number(b.slots) - Number(a.slots);
    if (sort === "total") return Number(b.totalDates) - Number(a.totalDates);
    return b.seen - a.seen;
  });

  return (
    <div className="slot-layout">
    <aside className="visa-sidebar">
      <h2>Visa category</h2>
      <div className="visa-options" role="group" aria-label="Visa category">{["", ...UPDATE_CATEGORIES].map(code => <button key={code} aria-pressed={category === code} onClick={() => setCategory(code)}>{code || "All"}</button>)}</div>
      <div className="visa-tagline" aria-live="polite">{VISA_TAGLINES[category]}</div>
    </aside>
    <section className="slot-panel" aria-label="Appointment reports">
      <div className="report-heading">
        <h2>{analytics ? "Recent slot observations" : "Latest reports by centre"}</h2>
        {analytics ? <button onClick={() => { setRevision(n => n + 1); onCheck(category, city); }}>Refresh</button> :
          <button onClick={() => { setRevision(n=>n+1); refresh(); onCheck(category, city); }} disabled={busy}>{busy ? "Checking…" : "Refresh"}</button>}
      </div>
      <div className="slot-filters">
        <label>City<select value={city} onChange={e => setCity(e.target.value)}>
          <option value="">All cities</option>
          {cities.map(name => <option key={name}>{name}</option>)}
        </select></label>
        <label>Appointment<select value={kind} onChange={e => setKind(e.target.value)}>
          <option value="">All types</option><option>OFC / VAC</option><option>Consular</option>
        </select></label>
        {!analytics && <label>Sort by<select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="recent">Last seen</option><option value="city">City</option>
          <option value="date">Earliest date</option><option value="slots">Most slots</option>
          <option value="total">Most dates</option>
        </select></label>}
      </div>
      {analytics ? <>
        <Trend category={category} city={city} kind={kind} detailed checked={revision} onView={setPhoto} />
        <OpeningHistory />
      </> : <>
      <div className="slot-summary" role="status">
        <strong>{category || "All visas"} · {centres} {centres === 1 ? "centre" : "centres"}</strong>
        {rows.length > 0 && <span>Last seen {reportedAt(lastSeen)}</span>}
        {error ? <span>Refresh failed. {result ? "Showing previous results." : "Please try again."}</span> :
          result ? <span>Page refreshed {timestamp.format(result.checked)} IST</span> : <span>Loading reports…</span>}
      </div>
      <div className="trend-layout"><div>
      {result && !rows.length && <LastSeenReport key={[category,city,kind,revision,Math.floor(result.checked / 300000)].join("|")} category={category} city={city} kind={kind} />}
      {rows.length > 0 && <div className="slot-list">
        {rows.map(row => (
          <article className="slot-result" key={row.code + row.location}>
            <div><h3>{row.location}</h3><small>{row.kind} · {row.type || row.code}</small></div>
            <strong><small>Earliest date</small>{row.earliestDate.replace(",", "")}</strong>
            <div><small>Slots</small>{row.slots}</div>
            <div><small>Dates</small>{row.totalDates || "—"}</div>
            <div><small>Last seen </small>{timestamp.format(row.seen)} IST</div>
            {row.url ? <button onClick={() => setPhoto(row)} aria-label={"View screenshot for " + row.location}>View image</button> : <span>No image</span>}
          </article>
        ))}
      </div>}
      </div>
      <div className="report-insights">
        <Trend category={category} city={city} kind={kind} checked={result ? Math.floor(result.checked / 90000) : 0} />
        {earliest && <EarliestCard category={earliest.code} earliest={{ ...earliest, seenLabel: reportedAt(earliest.seen) }} />}
      </div></div>
      </>}
      {photo && <Screenshot row={photo} close={() => setPhoto(null)} />}
    </section>
    </div>
  );
}
