import { useEffect, useState } from "react";
import { apiFetch, API_URL } from "../api";
import { istDay } from "../data/availability.mjs";
import { Fragment } from "react";
import { APPOINTMENT_CITIES } from "../constants";

const dateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric",
  hour: "numeric", minute: "2-digit", hour12: true,
});
export function reportedAt(value) {
  return value && Number.isFinite(+new Date(value)) ? dateTime.format(new Date(value)) + " IST" : "Time unavailable";
}

const calendarDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function DatesSeen({ rows, place }) {
  const observations = new Map();
  for (const row of rows) {
    if (!row.location?.toUpperCase().includes(place.toUpperCase())) continue;
    const type = /VAC|OFC/i.test(row.location) ? "OFC / VAC" : "Consular";
    const key = row.day + type;
    if (!observations.has(key)) observations.set(key, { day: row.day, type, dates: new Set() });
    for (const date of row.dates || []) observations.get(key).dates.add(date);
  }
  return <tr className="dates-seen"><td colSpan={3}>
    {[...observations.values()].sort((a,b) => b.day.localeCompare(a.day)).map(({ day, type, dates }) =>
      <div key={day + type}>
        <strong>Seen <time dateTime={day}>{calendarDate.format(new Date(day))}</time> · {type}</strong>
        <span>Appointment dates</span>
        {dates.size ? [...dates].sort().map(date => <time key={date} dateTime={date}>{calendarDate.format(new Date(date))}</time>) : "Not recorded"}
      </div>
    )}
  </td></tr>;
}

export function EarliestCard({ category, earliest, period = "the latest matching reports", children }) {
  return (<section className="earliest-report" aria-live="polite">
          <h3>Earliest date seen <span data-category={category}>{category}</span></h3>
          <strong>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4" />
            </svg>
            {earliest.earliestDate.replace(",", "")}
          </strong>
          <div>{earliest.location} · {earliest.kind}</div>
          <small>Seen {earliest.seenLabel}</small>
          {children}
          <small>Based on {period}. Availability may change.</small>
        </section>);
}

async function loadTrends(period, signal) {
  try {
    return await apiFetch("/api/updates/trends?days=" + period, {signal});
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  const updates = await apiFetch("/api/updates?days=" + period, {signal});
  const now = Date.now();
  const days = Array.from({length:period}, (_,i) => istDay(now - (period-1-i)*86400000));
  const rows = [];
  for (const item of updates) {
    const seen = Date.parse(item.capturedAt);
    const slots = Number(item.count);
    if (!Number.isFinite(seen) || seen > now || !Number.isSafeInteger(slots) || slots <= 0 ||
        !item.location || /error|denied|timeout|loading|unwanted/i.test(item.note || "")) continue;
    const day = istDay(seen);
    if (!days.includes(day)) continue;
    const dates = [...new Set([item.date, ...(item.openedDates || [])]
      .filter(value => typeof value === "string" && Number.isFinite(Date.parse(value)))
      .map(value => new Date(value + (/^\d{4}-\d\d-\d\d$/.test(value) ? "T00:00Z" : " UTC")).getTime())
      .filter(Number.isFinite).map(time => new Date(time).toISOString().slice(0,10))
      .filter(date => date >= day))].sort();
    rows.push({day, slots, dates, location:item.location, category:item.category,
      preview:item.hasScreenshot && dates.length ? {id:item._id, date:dates[0], seen:item.capturedAt} : null});
  }
  return {days, rows, retained:true};
}

function EarliestByCity({ rows, city, category, kind, checked, period, setPeriod }) {
  const format = day => calendarDate.format(new Date(day + "T12:00Z"));

  const [history, setHistory] = useState(null);
  useEffect(() => {
    if (period === 7) return;
    const controller = new AbortController();
    setHistory(null);
    loadTrends(period, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;
        setHistory(data?.days?.length === period && Array.isArray(data.rows) ? data : false);
      })
      .catch(() => { if (!controller.signal.aborted) setHistory(false); });
    return () => controller.abort();
  }, [period, checked]);
  const reports = period === 7 ? rows : history?.days?.length === period
    ? history.rows.filter(row => (!category || row.category === category) && (!kind || kind === (/VAC|OFC/i.test(row.location) ? "OFC / VAC" : "Consular")))
    : null;
  return <section className="city-recent">
    <h3>Earliest date seen by city</h3>
    <small>{category || "All visas"} · {kind || "All types"} · Last {period} days (IST)</small>
    <label>Period<select value={period} onChange={e => setPeriod(Number(e.target.value))}>
      <option value="7">7 days</option><option value="14">2 weeks</option><option value="30">1 month (30 days)</option>
    </select></label>
    {!reports ? <div role="status">{history === false ? "History unavailable. Try refreshing." : "Loading reports?"}</div> : APPOINTMENT_CITIES.map(place => {
      const matches = reports.filter(row => row.location?.toUpperCase().includes(place.toUpperCase()));
      const earliest = matches.flatMap(row => row.dates || []).sort()[0];
      const seen = matches.filter(row => row.dates?.includes(earliest)).map(row => row.day).sort().pop();
      return <div key={place} className={city === place ? "selected-city" : undefined}>
        <strong>{place}</strong>
        {earliest ? <b>{format(earliest)}</b> : <small>{matches.length ? "Date unavailable" : "No report in " + period + " days"}</small>}
        {seen && <small>Seen {format(seen)}</small>}
      </div>;
    })}
  </section>;
}

function EarliestImage({ rows, city, category, onView }) {
  const [failed, setFailed] = useState(null);
  const matching = rows.filter(row => row.location?.toUpperCase().includes(city.toUpperCase()) && row.dates?.length);
  const date = matching.map(row => row.dates[0]).sort()[0];
  if (!date) return null;
  const report = matching.filter(row => row.preview?.date === date)
    .sort((a, b) => Date.parse(b.preview.seen) - Date.parse(a.preview.seen))[0];
  const source = report || matching.filter(row => row.dates[0] === date).sort((a,b) => b.day.localeCompare(a.day))[0];
  const earliestDate = calendarDate.format(new Date(date + "T12:00Z")).replace(/^(\d) /, "0$1 ");
  const earliest = {
    earliestDate, location: source.location,
    kind: /VAC|OFC/i.test(source.location) ? "OFC / VAC" : "Consular",
    seenLabel: report ? reportedAt(report.preview.seen) : calendarDate.format(new Date(source.day + "T12:00Z")) + " IST",
  };
  const id = report?.preview.id;
  const url = API_URL + "/api/updates/" + encodeURIComponent(id) + "/screenshot";
  return <EarliestCard category={category || source.category} earliest={earliest} period="matching reports from the last 7 days">
    <div className="trend-photo">
    {!id || failed === id ? <small>No screenshot available for this date.</small> :
      <button type="button" onClick={() => onView({ location: report.location, earliestDate, url })}>
        <img key={id} src={url} loading="lazy" alt={"Appointment report for " + earliestDate} onError={() => setFailed(id)} />
        View full image
      </button>
    }
    </div>
  </EarliestCard>;
}

export function Trend({ category, city, kind, checked, detailed = false, onView }) {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState(7);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (detailed) setData(null);
    const controller = new AbortController();
    const timer = detailed && setTimeout(() => setTick(n => n + 1), 90000);
    loadTrends(7, controller.signal)
      .then(value => {
        if (!controller.signal.aborted) setData(value?.days?.length === 7 && Array.isArray(value.rows) ? value : false);
      })
      .catch(() => { if (!controller.signal.aborted) setData(false); });
    return () => { clearTimeout(timer); controller.abort(); };
  }, [checked, detailed, tick]);
  const rows = (data?.rows || []).filter(row => {
    const type = /VAC|OFC/i.test(row.location) ? "OFC / VAC" : "Consular";
    return (!category || row.category === category) && (!kind || kind === type);
  });
  function dailyPeaks(place) {
    const values = {};
    for (const row of rows) {
      if (!row.location?.toUpperCase().includes(place.toUpperCase())) continue;
      values[row.day] = Math.max(values[row.day] || 0, row.slots);
    }
    return values;
  }
  const peaks = dailyPeaks(city);
  const max = Math.max(0, ...Object.values(peaks));
  return <div className={detailed ? "analytics-grid" : "trend-summary"}>
    <div className="report-insights">
    <section className="trend">
    <h2>Our reports · 7 days</h2>
    {data?.retained && <small>Based on retained reports only. History may be incomplete.</small>}
    <p>{category || "All visas"} · {city || "All cities"} · {kind || "All types"}</p>
    {!max ? <p role="status">{data === false ? "Trend unavailable. Try refreshing." : !data ? "Waiting for reports…" : "No reports for this selection in the last seven days."}</p> :
      <><div className="trend-bars">{data.days.map(day => {
        const count = peaks[day];
        return <div key={day}><b>{count || "—"}</b>
          <i style={{height: (count || 0) / max * 115}} />
          <time dateTime={day}>{new Date(day + "T12:00Z").toLocaleDateString("en-GB", {day:"numeric",month:"short",timeZone:"UTC"})}</time>
        </div>;
      })}</div>
      <p>Highest slot count in one report each day (IST). A dash means no report. Slots may have filled.</p></>}
    </section>
    {detailed && max > 0 && <EarliestImage category={category} rows={rows} city={city} onView={onView} />}
    {detailed && data && <EarliestByCity period={period} setPeriod={setPeriod} checked={checked} rows={rows} city={city} category={category} kind={kind} />}
    </div>
    {detailed && data && <section className="trend">
      <h2>City comparison</h2>
      <p>{category || "All visas"} · {kind || "All types"} · All cities</p>
      <table className="city-peaks">
        <thead><tr><th>City</th><th>Days with reports</th><th>Peak slots</th></tr></thead>
        <tbody>{APPOINTMENT_CITIES.map(place => {
          const values = Object.values(dailyPeaks(place));
          return <Fragment key={place}><tr className={city === place ? "selected-city" : ""}>
            <th scope="row">{place}</th><td>{values.length} / 7</td><td>{values.length ? Math.max(...values) : "—"}</td>
          </tr>
          {values.length > 0 && (!city || city === place) && <DatesSeen rows={rows} place={place} />}
          </Fragment>;
        })}</tbody>
      </table>
      <p>Seen dates use Indian time. Older reports may show only the earliest appointment date. Peak slots is the highest count in a single report this week.</p>
    </section>}
  </div>;
}

