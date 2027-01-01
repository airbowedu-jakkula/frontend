import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { reportedAt } from "./SlotTools";
import { matchReport } from "../data/availability.mjs";

const formatDay = new Intl.DateTimeFormat("en-GB", {
  day:"numeric", month:"short", year:"numeric", timeZone:"UTC"
});

async function latestReport(category, city, kind, signal) {
  const query = new URLSearchParams({category, city, kind});
  // The archive needs one category; all visas uses the recent reports below.
  if (category) try {
    const archive = await apiFetch("/api/updates/opening-history?" + query, {signal});
    const latest = archive.rows.find(row => row.dates?.length);
    if (latest) return {
      seen:formatDay.format(new Date(latest.day)) + " IST",
      date:formatDay.format(new Date([...latest.dates].sort()[0])),
      label:"Earliest appointment reported that day"
    };
  } catch (error) {
    if (signal.aborted) throw error;
  }
  const rows = await apiFetch("/api/updates?days=90&category="+encodeURIComponent(category), {signal});
  const last = rows.find(row => matchReport(row, {category, city}, kind) &&
    Number(row.count)>0 && Number.isFinite(Date.parse(row.date)) &&
    Date.parse(row.capturedAt)<=Date.now() && !/error|loading|timeout|unwanted/i.test(row.note || ""));
  return last ? {
    seen:reportedAt(last.capturedAt), date:last.date.replace(",",""),
    label:"Appointment date", location:last.location
  } : {limited:rows.length >= 300};
}

export default function LastSeenReport({category, city, kind}) {
  const [report,setReport] = useState(null);
  useEffect(()=>{
    const controller=new AbortController();
    let stopped=false;
    const timeout=setTimeout(()=>controller.abort(),15000);
    latestReport(category,city,kind,controller.signal)
      .then(data=>{if (!stopped) setReport(data);})
      .catch(()=>{if (!stopped) setReport({failed:true});})
      .finally(()=>clearTimeout(timeout));
    return ()=>{stopped=true;clearTimeout(timeout);controller.abort();};
  },[category,city,kind]);
  return <article className="last-seen-report" role="status">
    <h3>{category || "All visas"} · {report?.location || city || "All cities"} · {kind || "All types"}</h3>
    {!report ? <p>Checking previous reports...</p> : report.seen ? <>
      <p>Last seen <strong>{report.seen}</strong></p>
      <p>{report.label} <b>{report.date}</b></p>
      <small>Historical report. Availability may have changed.</small>
    </> : <>
      <p><strong>Last seen unavailable</strong></p>
      <small>{report.failed ? "Could not load previous reports. Try refreshing." : report.limited ?
        "No match in the latest 300 reports for this selection." : "No matching report found in the last 90 days."}</small>
    </>}
  </article>;
}
