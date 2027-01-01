import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { groups, matchReport } from "../data/availability.mjs";
import { reportedAt } from "./SlotTools";
import "./CityHistory.css";

const dateFormat = new Intl.DateTimeFormat("en-GB",{timeZone:"UTC",day:"numeric",month:"short",year:"numeric"});
function appointmentDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? dateFormat.format(new Date(date)) : date.replace(",","");
}

async function load(city,category,kind,before,signal) {
  const query = new URLSearchParams({city,category,kind,before});
  try {
    return await apiFetch("/api/updates/city-history?"+query,{signal});
  } catch (error) {
    if (error.status !== 404 || before) throw error;
    // Older servers only expose retained public updates.
    const updates = await apiFetch("/api/updates?days=90"+(category?"&category="+encodeURIComponent(category):""),{signal});
    const rows = updates.map(row=>matchReport(row,{city,category},kind))
      .filter(row=>row && +row.count>0 && Number.isFinite(Date.parse(row.capturedAt)) && !/error|denied|timeout|loading|unwanted/i.test(row.note||""))
      .map(row=>({_id:row._id,category:row.category,kind:row.kind,seen:row.capturedAt,slots:+row.count,
        dates:row.openedDates?.length ? row.openedDates : row.date ? [row.date] : []}));
    return {rows, limited:true};
  }
}

export default function CityHistory({city,kind=""}) {
  const [category,select] = useState("");
  return <section className="city-history">
    <div className="city-history-top">
      <h2>{city} slot history</h2>
      <select aria-label="History visa category" value={category} onChange={e=>select(e.target.value)}>
        <option value="">All visa categories</option>
        {groups.map(group=><option key={group}>{group}</option>)}
      </select>
    </div>
    <HistoryRows key={[city,category,kind].join("|")} city={city} category={category} kind={kind}/>
  </section>;
}

function HistoryRows({city,category,kind}) {
  const [data,setData]=useState(null);
  const [before,setBefore]=useState("");
  const [retry,refresh]=useState(0);
  const [failed,setFailed]=useState(false);
  const [busy,setBusy]=useState(true);
  useEffect(()=>{
    let stopped=false,controller,timer;
    async function fetchPage() {
      controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),15000);
      setBusy(true);
      try {
        const result=await load(city,category,kind,before,controller.signal);
        if (stopped) return;
        setData(previous=>before ? {...result,rows:[...previous.rows,...result.rows]} : result);
        setFailed(false);
      } catch { if (!stopped) setFailed(true); }
      finally {
        clearTimeout(timeout);
        if (!stopped) {
          setBusy(false);
          if (!before) timer=setTimeout(fetchPage,60000);
        }
      }
    }
    fetchPage();
    return ()=>{stopped=true;controller.abort();clearTimeout(timer);};
  },[city,category,kind,before,retry]);
  return <>
    <p>{kind || "All appointment types"} · Times in IST. Counts are per observation. Repeated reports can include the same slots.</p>
    {data?.limited && <p>Showing recent reports only. The full archive is unavailable.</p>}
    {failed && <p role="alert">Could not load history. <button disabled={busy} onClick={()=>refresh(x=>x+1)}>Retry</button></p>}
    {!data && busy && <p>Loading history...</p>}
    {data?.rows.length===0 && <p>No saved reports match this selection.</p>}
    {data?.rows.length>0 && <table aria-label={city+" observations"}>
      <thead><tr><th>Seen (IST)</th><th>Visa</th><th>Appointment</th><th>Slots seen</th><th>Appointment dates</th></tr></thead>
      <tbody>{data.rows.map(row=>{
        const dates=row.dates.map(appointmentDate);
        return <tr key={row._id}>
          <td data-label="Seen (IST)">{reportedAt(row.seen)}</td>
          <td data-label="Visa">{row.category}</td>
          <td data-label="Appointment">{row.kind}</td>
          <td data-label="Slots seen"><strong>{row.slots}</strong></td>
          <td data-label="Dates">{dates.length>3 ? <details><summary>{dates.length} dates</summary>{dates.join(", ")}</details> : dates.join(", ") || "Not recorded"}</td>
        </tr>;
      })}</tbody>
    </table>}
    {data?.next && !failed && <button disabled={busy} onClick={()=>setBefore(data.next)}>Show older reports</button>}
    {before && <button disabled={busy} onClick={()=>setBefore("")}>Return to latest reports</button>}
  </>;
}
