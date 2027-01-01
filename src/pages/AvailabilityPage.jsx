import CityHistory from "../components/CityHistory";
﻿import { useEffect, useState } from "react";
import PageShell from "../components/PageShell";
import { Screenshot } from "../components/CategoryAvailabilityOverview";
import { reportedAt } from "../components/SlotTools";
import { apiFetch } from "../api";
import useSlotReports, { prepareRows } from "../useSlotReports";
import { availability, cities, groups, dailyPeaks, matchReport } from "../data/availability.mjs";
import lists from "../data/checklists.json";
import "./Availability.css";

export function AvailabilityLinks({current}) {
  return <nav className="av-links" aria-label="Availability by category and city">
    {availability.map(p=><a key={p.slug} href={p.path} aria-current={current===p.slug?"page":undefined}>{p.name}</a>)}
  </nav>;
}

function Tabs({options, value, select, label}) {
  return <div className="av-tabs" role="group" aria-label={label}>
    {options.map(v=><button key={v} type="button" aria-pressed={v===value} onClick={()=>select(v)}>
      {typeof v === "number" ? v+" days" : v || "All"}
    </button>)}
  </div>;
}

const shortDate = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",timeZone:"UTC"});
function Trends({page,kind}) {
  const [days,setDays] = useState(7);
  const [history,setHistory] = useState(null);
  const [failed,setFailed] = useState(false);
  const [revision,retry] = useState(0);
  useEffect(()=>{
    let stopped=false, timer, controller, legacy=false;
    async function load() {
      controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),15000);
      const options={signal:controller.signal};
      try {
        let data;
        if (!legacy) {
          try { data=await apiFetch("/api/updates/trends?days=30",options); }
          catch (error) { if (error.status===404) legacy=true; else throw error; }
        }
        if (!Array.isArray(data?.rows)) {
          const list=await apiFetch("/api/updates?days=30"+(page.category?"&category="+encodeURIComponent(page.category):""),options);
          if (!Array.isArray(list)) throw new Error("History unavailable");
          data={rows:list,limited:list.length>=300};
        }
        if (!stopped) { setHistory({...data,now:Date.now()}); setFailed(false); }
      } catch { if (!stopped) setFailed(true); }
      finally {
        clearTimeout(timeout);
        if (!stopped) timer=setTimeout(load,120000);
      }
    }
    load();
    return ()=>{ stopped=true; clearTimeout(timer); controller.abort(); };
  },[revision,page]);
  const points=history ? dailyPeaks(history.rows,page,kind,days,history.now) : [];
  const count=points.filter(p=>p.slots).length;
  const peak=Math.max(0,...points.map(p=>p.slots||0));
  return <section className="av-box">
    <div className="av-row"><h2>Slot trends</h2><Tabs options={[7,14,30]} value={days} select={setDays} label="Reporting period"/></div>
    <p>Highest slot count in one report each day (IST)</p>
    {failed && <p role="alert">Could not update trends. <button onClick={()=>retry(n=>n+1)}>Retry</button></p>}
    {!history && !failed && <p>Loading trends...</p>}
    {history && (count ? <>
      <div className="av-bars" aria-label="Daily peaks" role="list">
        {points.map(({day,slots})=>{
          const label=day+" · "+(slots ? slots+" slots" : "No report");
          return <div key={day} title={label} role="listitem" aria-label={label}>
            {days<=14 && slots}<i style={{height:slots?Math.max(3,slots/peak*120):0}}/>
          </div>;
        })}
      </div>
      <div className="av-row"><small>{shortDate.format(new Date(points[0].day))}</small><small>{shortDate.format(new Date(points.at(-1).day))}</small></div>
      <p aria-live="polite">Reports on {count} of {days} days · Peak of {peak} {peak===1?"slot":"slots"}</p>
      <small>A gap means no report was recorded.</small>
    </> : <p>No matching reports in the past {days} days.</p>)}
    {history?.limited && <p>Based on the latest 300 reports. Earlier days may be incomplete.</p>}
  </section>;
}

export default function AvailabilityPage({page}) {
  const [kind,setKind]=useState("");
  const [photo,setPhoto]=useState(null);
  const [prompt,setPrompt]=useState(null);
  const {result,busy,error,refresh}=useSlotReports(60000);
  const reports=groups.flatMap(category=>prepareRows(result?.data[category] || [])
    .map(row=>matchReport({...row,category},page,kind)))
    .filter(row=>row && Number.isFinite(Date.parse(row.earliestDate)))
    .sort((a,b)=>b.seen-a.seen);
  const names=page.city ? groups : cities;
  const keyOf=row=>page.city ? row.category : row.city;
  const docs=lists.filter(l=>page.category===l.group);
  return <PageShell label={<><a href="/">Home</a> / <a href="/updates/">Slot updates</a> / {page.name}</>}
    title={page.title} summary={page.summary} appointment={{city:page.city,category:page.category,prompt}}>
    <div className="page-width av-page">
      <div className="av-row">
        <span>{reports.length>0 && <>Last report · {reportedAt(reports[0].seen)} · </>}Reported dates may have filled.</span>
        <a href="https://www.usvisascheduling.com/" target="_blank" rel="noopener noreferrer">Official appointment portal ↗</a>
      </div>
      {error && <p role="alert">Refresh failed. {result && "Showing previous reports."} <button onClick={refresh}>Retry</button></p>}
      <div className={"av-cards"+(page.category?" av-cities":"")}>
        {names.map((name,i)=>{
          const first=reports.filter(r=>keyOf(r)===name).sort((a,b)=>Date.parse(a.earliestDate)-Date.parse(b.earliestDate))[0];
          return <section className="av-box" key={name}>
            <div className="av-row"><a className={"av-tag av-"+(page.city?i:0)} href={availability.find(p=>p.name===name).path}>{name}</a><small>Earliest seen</small></div>
            <strong className={first ? "" : "av-missing"}>{first ? first.earliestDate.replace(",","") : !result ? busy?"Loading...":"Unavailable" : "No report"}</strong>
            {first && <p>{first.kind} · {first.slots} {Number(first.slots)===1?"slot":"slots"}</p>}
          </section>;
        })}
      </div>
      <div className="av-main">
        <section className="av-box">
          <div className="av-row"><h2>Latest reports</h2><Tabs label="Appointment type" options={["","OFC / VAC","Consular"]} value={kind} select={setKind}/></div>
          <p>Appointment date and time last seen (IST)</p>
          {result && !reports.length && <p>No matching reports. This does not mean appointments are unavailable.</p>}
          {reports.map(row=><div className="av-report" key={row.category+row.location}>
            <span className={"av-tag av-"+groups.indexOf(row.category)}>{keyOf(row)}</span>
            <b>{row.earliestDate.replace(",","")}</b>
            <div>{row.kind} · {row.slots} {Number(row.slots)===1?"slot":"slots"}<small>{reportedAt(row.seen)}</small></div>
            {page.city ? null : row.url ? <button onClick={()=>setPhoto(row)}>View image</button> : <small>No image</small>}
          </div>)}
        </section>
        <Trends page={page} kind={kind}/>
      </div>
      {page.city && <CityHistory city={page.city} kind={kind} />}
      <div className="av-row av-help">
        <div><h2>Need help booking {page.city?"in "+page.city:"a "+page.category+" slot"}?</h2><p>{page.city ? "Tell us your visa category and travel plans." : "Tell us your preferred appointment city and travel plans."}</p></div>
        <button onClick={()=>setPrompt({visa:page.category,place:page.city})}>Get booking assistance →</button>
      </div>
      <div className="av-bottom">
        <section className="av-box"><h2>{page.name} appointment FAQs</h2>
          <details open><summary>{page.question}</summary><p>{page.answer}</p></details>
          <details><summary>How is the earliest date selected?</summary><p>We compare the earliest dates in the latest matching reports for each centre. The chart period only changes the historical graph.</p></details>
          <details><summary>Can I book for my whole family?</summary><p>A reported slot count does not guarantee a group booking. Check your entire group on the official portal before arranging travel.</p></details>
        </section>
        <section className="av-box av-resources"><h2>Prepare for your appointment</h2>
          <a href="/checklists/">Biometrics and interview checklists →</a>
          {docs.map(l=><a key={l.category} href={"/checklist-"+l.category.replace(/[^a-z0-9]/gi,"")+".pdf"} download>{l.category} checklist PDF ↓</a>)}
          {page.links.map(l=><a key={l.id} href={"/blog/"+l.id+"/"}>{l.label} →</a>)}
        </section>
      </div>
      <AvailabilityLinks current={page.slug}/>
      {photo && <Screenshot row={photo} close={()=>setPhoto(null)} />}
    </div>
  </PageShell>;
}
