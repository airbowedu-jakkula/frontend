import { sections, indiaUrl, reminder } from "../data/documentSections.mjs";
import { useState, useEffect } from "react";
import { apiFetch } from "../api";
import { APPOINTMENT_CITIES, UPDATE_CATEGORIES } from "../constants";
import PageShell from "../components/PageShell";
import ResourceNav from "../components/ResourceNav";
import lists from "../data/checklists.json";

function Choice({ name, options, label }) {
  return <select name={name} aria-label={label} required>
    <option value="">{label}</option>
    {options.map(option => <option key={option}>{option}</option>)}
  </select>;
}

function Experiences() {
  const [rows, setRows] = useState(null);
  const [category, setCategory] = useState("B1/B2");
  const [status, setStatus] = useState("");
  useEffect(() => {
    apiFetch("/api/feedback/experiences").then(data => setRows(Array.isArray(data) ? data : false)).catch(() => setRows(false));
  }, []);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("Sending...");
    try {
      const body = Object.fromEntries(new FormData(form));
      body.consent = body.consent === "on";
      const result = await apiFetch("/api/feedback/experiences",{method:"POST",body:JSON.stringify(body)});
      if (!result?.ok) throw Error("Unable to submit. Try again later.");
      form.reset();
      setStatus("Thank you. Your experience is awaiting review.");
    } catch (error) { setStatus(error.message); }
  }
  const matches = (rows || []).filter(r => r.interview.category === category);
  return <>
    <details className="experience-submit">
      <summary>Share your experience</summary>
      <form onSubmit={submit}>
        <p>Share only your own experience. Leave out names, contact details, document numbers and case identifiers.</p>
        <Choice name="category" options={UPDATE_CATEGORIES} label="Visa category" />
        <Choice name="city" options={APPOINTMENT_CITIES} label="Interview city" />
        <label>Interview month <input type="month" name="month" required max={new Date(Date.now()+19800000).toISOString().slice(0,7)} /></label>
        <textarea name="message" aria-label="Your experience" required minLength={30} maxLength={3000} rows={6} placeholder="What questions were you asked? What helped you prepare?" />
        <label><input name="consent" type="checkbox" required /> I agree to public sharing of my story, visa category, interview city and month after review.</label>
        <button disabled={status === "Sending..."}>Submit for review</button>
        <div role="status">{status}</div>
      </form>
    </details>
    <div className="post-filters experience-options" role="group" aria-label="Visa category">
      {["B1/B2", "F1/F2", "H1B/H4"].map(code => (
        <button key={code} type="button" aria-pressed={category === code} onClick={() => setCategory(code)}>{code}</button>
      ))}
    </div>
    {!matches.length && <p role="status">{rows === null ? "Loading experiences..." : rows === false ? "Experiences are unavailable right now." : "No published experiences for " + category + " yet."}</p>}
    {matches.map(r => <article className="experience-entry" key={r._id}>
      <b>{r.interview.category} &middot; {r.interview.city}</b> &middot; {r.interview.month}
      <p>{r.message}</p>
    </article>)}
  </>;
}

export default function CommunityResources({ checklists }) {
  return <PageShell label="Resources" title={checklists ? "Document checklists" : "Inside the visa interview"}
    summary={checklists ? "What to carry for biometrics and your consular interview in India. Follow your appointment letter for any additional requirements." : "Personal accounts from applicants. Questions and outcomes vary by case."}>
    <section className="section guide-page-section"><div className="container guide-split-layout">
      <ResourceNav active={checklists ? "checklists" : "experiences"} />
      <div className={checklists ? "document-grid" : "experience-page"}>{checklists ? lists.map(item => <article key={item.category} className="experience-entry">
        <h2><span>{item.category}</span>{item.title}</h2>
        <details className="document-preview">
          <summary>View checklist</summary>
          <p>{reminder}</p>
          {sections(item).map(([heading, docs]) => <section key={heading}>
            <h3>{heading}</h3>
            {docs.map(doc => <label key={doc}><input type="checkbox" />{doc}</label>)}
          </section>)}
          <a href={indiaUrl}>U.S. Embassy in India</a> &middot; <a href={item.url}>State Department guidance</a>
        </details>
        <a download aria-label={`Download ${item.category} PDF`} href={"/checklist-" + item.category.replace(/[^a-z0-9]/gi,"") + ".pdf"}>Download PDF &darr;</a>
      </article>) : <Experiences />}</div>
    </div></section>
  </PageShell>;
}
