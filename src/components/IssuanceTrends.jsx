import { useState } from "react";
import { annual, latestMonth, postTotals, postSource } from "../data/issuances";
import { CATEGORY_GROUPS } from "../constants";
import "./IssuanceTrends.css";

const names = {
  "B1/B2": "Visitors", "F1/F2": "Students and family", "H1B/H4": "Workers and family",
  "L1/L2": "Company transfers", "J1/J2": "Exchange visitors", "C1/D": "Transit and crew",
  "M1/M2": "Vocational students", "O1/O2/O3": "Extraordinary ability",
  "P1/P2/P3": "Athletes and artists", "E1/E2/E3": "Trade and employment",
  "K1/K2": "Fiancés and children", "R1/R2": "Religious workers", I: "Media",
};
// Combined visa codes are distinct entries in the source tables.
const combined = {
  "B1/B2": ["B1", "B1/B2", "B2"],
  "C1/D": ["C1", "C1/D", "D"],
  "C4/D3": ["C4", "C4/D3"],
};
const extraCodes = [
  "A1/A2/A3", "BBBCC/BBBCV", "C2/C3", "C4/D3", "CW1/CW2", "E2C/E3D/E3R",
  "G1/G2/G3/G4/G5", "H1B1/H1C", "H2A/H2B", "H3", "K3/K4", "N8/N9",
  "NATO1/NATO2/NATO3/NATO4/NATO5/NATO6/NATO7", "P4", "Q1", "T2/T3/T4/T5/T6",
  "TN/TD", "U1/U2/U3/U4/U5",
];
const groups = [...CATEGORY_GROUPS, ...extraCodes].map(code => ({
  code, title: names[code] ? code + " · " + names[code] : code,
  fields: combined[code] || code.split("/"),
}));
function totals(rows, fields) {
  return rows.map(row => fields.every(key => row[key] == null) ? null :
    fields.reduce((sum, key) => sum + (row[key] ?? 0), 0));
}
const format = new Intl.NumberFormat("en-IN").format;

function change(value, previous) {
  if (value == null || previous == null) return "—";
  if (!previous) return value ? "From zero" : "No change";
  const delta = (value / previous - 1) * 100;
  return (delta > 0 ? "↑ +" : delta < 0 ? "↓ " : "") + delta.toFixed(1) + "%";
}

function Chart({ title, fields, rows }) {
  const values = totals(rows, fields);
  const peak = Math.max(...values.filter(v => v != null), 1);
  const points = values.map((v, i) => [54 + 120 * i, 148 - 99 * v / peak]);
  return <article>
    <h3>{title}</h3>
    <svg role="img" aria-label={values.slice(1).map((v,i) => rows[i+1].label + " " + change(v,values[i])).join(", ")} viewBox="0 0 348 158">
      {points.map(([x,y],i) => values[i] != null && <path key={x} d={`M${x} ${y} V154`} stroke="currentColor" opacity=".25" strokeDasharray="4 4" />)}
      {points.slice(1).map(([x,y],i) => {
        const [prevX,prevY] = points[i];
        if (values[i] == null || values[i+1] == null) return null;
        return <g key={x} className={values[i+1] === values[i] ? "" : values[i+1] > values[i] ? "gain" : "loss"}>
          <line x1={prevX} y1={prevY} x2={x} y2={y} stroke="currentColor" strokeWidth="4" />
          <text x={x-60} y={Math.min(prevY,y)-16} textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="700">{change(values[i+1],values[i])}</text>
        </g>;
      })}
      {points.map(([x,y],i) => values[i] != null && <circle key={x} cx={x} cy={y} r="6" fill="currentColor" />)}
    </svg>
    <div className="issue-values">{rows.map((row,i) => <span key={row.label}>{row.label}<strong>{values[i] == null ? "—" : format(values[i])}</strong></span>)}</div>
  </article>;
}

export default function IssuanceTrends({ children }) {
  const [monthly, setMonthly] = useState(false);
  const [selection, setSelection] = useState("");
  const [expanded, setExpanded] = useState(false);
  const rows = monthly ? latestMonth : annual;
  const selected = groups.find(g => g.code === selection);
  const charts = groups.filter(group => ["B1/B2", "F1/F2", "H1B/H4"].includes(group.code));
  const shown = selected ? [selected] : expanded ? groups : groups.slice(0, CATEGORY_GROUPS.length);
  return <>
  <section className="issuances" aria-label="Official visa issuance statistics">
    <h2>U.S. visa issuance trends</h2>
    <p>Figures from the U.S. Department of State count visas issued. They do not measure appointment availability or approval rates.</p>
    <div className="issue-switch" role="group" aria-label="Comparison period">
      <button aria-pressed={!monthly} onClick={() => setMonthly(false)}>Annual trends</button>
      <button aria-pressed={monthly} onClick={() => setMonthly(true)}>Latest statistics · Feb 2026</button>
    </div>
    <h3>{monthly ? "February issuances at five U.S. posts in India" : "Annual issuances to Indian nationals worldwide"}</h3>
    <p>{monthly ? "February only, across all nationalities in Chennai, Hyderabad, Kolkata, Mumbai and New Delhi." : "By nationality, regardless of issuing post. Each U.S. fiscal year runs from October to September."}</p>
    <div className="issue-grid">{charts.map(({title,fields}) => <Chart key={title} {...{ title, fields, rows }} />)}</div>
    <p>Each graph uses its own scale. Arrows show the change from the previous matching period. {monthly ? "Zero means no issuances listed at these posts." : "A dash means the class or comparison was unavailable."}</p>
  </section>
  {children}
  <section className="issuances" aria-labelledby="category-comparison">
    <h2 id="category-comparison">Visa issuances by category</h2>
    <p>{monthly ? "February comparison · Five U.S. posts in India" : "Annual comparison · Indian nationals worldwide"}</p>
    <label className="issue-filter">Visa category
      <select value={selection} onChange={e => setSelection(e.target.value)}>
        <option value="">All guide categories</option>
        <optgroup label="Visa Guide">{groups.slice(0, CATEGORY_GROUPS.length).map(g => <option key={g.code} value={g.code}>{g.title}</option>)}</optgroup>
        <optgroup label="Additional categories">{extraCodes.map(code => <option key={code}>{code}</option>)}</optgroup>
      </select>
    </label>
    {!selection && <div className="issue-switch"><button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? "Show guide categories only" : "Show all grouped categories in the table"}
    </button></div>}
    <p>Totals combine the listed classes. B1/B2 includes B1, B2 and combined B1/B2 visas. C1/D includes C1, D and combined C1/D visas. Each issuance counts once.</p>
    <div className="issue-table" tabIndex={0} role="region" aria-label="Grouped visa categories">
      <table>
        <thead><tr><th scope="col">Category</th>{rows.map(row => <th scope="col" key={row.label}>{row.label}</th>)}<th scope="col">Latest change</th></tr></thead>
        <tbody>{shown.map(({code, fields}) => {
          const values = totals(rows, fields);
          const [, previous, latest] = values;
          const direction = latest == null || previous == null || latest === previous ? "" : latest > previous ? "gain" : "loss";
          return <tr key={code}>
            <th scope="row">{code}</th>
            {values.map((value,i) => <td key={rows[i].label}>{value == null ? "—" : format(value)}</td>)}
            <td className={direction}>{change(latest, previous)}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <div className="issue-links">Official reports {rows.map(row => <a key={row.label} href={row.url} target="_blank" rel="noopener noreferrer">{row.label} ↗</a>)}</div>
    {!monthly && <details>
      <summary>All nonimmigrant classes · Five posts in India</summary>
      <p>This total includes all nationalities and additional visa classes. It covers Chennai, Hyderabad, Kolkata, Mumbai and New Delhi.</p>
      <div className="issue-values">{postTotals.map(row => <span key={row.label}>{row.label}<strong>{format(row.total)}</strong></span>)}</div>
      <a href={postSource} target="_blank" rel="noopener noreferrer">Official annual totals · Table XVIII ↗</a>
    </details>}
  </section>
  </>;
}
