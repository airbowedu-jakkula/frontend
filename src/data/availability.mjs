export const groups = ["B1/B2", "F1/F2", "H1B/H4"];
export const cities = ["Hyderabad", "Chennai", "Mumbai", "New Delhi", "Kolkata"];
const topics = [
  ["Visitor and business appointments", "Compare visitor appointment dates across all five cities. A report for one applicant does not confirm a family can book together.", "visitor-interview-questions", "B1/B2 interview practice"],
  ["Student and dependent appointments", "Compare student and dependent reports with your programme start date. An F1 report does not guarantee an F2 appointment.", "student-i20-review", "Review your I-20"],
  ["Work and dependent appointments", "Compare H1B and H4 reports across India. Check the exact appointment type for each family member before making travel plans.", "h1b-stamping-checklist", "H1B stamping checklist"]
];
export const availability = [...groups,...cities].map((name,i) => {
  const category = groups.includes(name) ? name : "";
  const city = category ? "" : name;
  const slug = name === "New Delhi" ? "delhi" : name.toLowerCase().replace("/", "-");
  return {name, category, city, slug, path:"/visa-slots/"+slug+"/",
    title:category ? name+" U.S. visa slot availability in India" : name+" U.S. visa slot availability",
    summary:category ? topics[i][1] : "Compare reported biometrics and consular interview dates in "+city+" for B1/B2, F1/F2 and H1B/H4.",
    links:topics.filter((_,index)=>!category || index===i).map(([, ,id,label])=>({id,label})),
    question:city ? "Which "+city+" appointment does a date cover?" : "How should I compare "+name+" appointments?",
    answer:city ? city+" VAC reports cover biometrics. A consular report refers to an interview. Check the address on each appointment confirmation." : topics[i][0]+ " are grouped here. Match your exact visa class and compare the same appointment type across cities."
  };
});

export const istDay = time => new Date(time + 19800000).toISOString().slice(0,10);
export function matchReport(row, page, kind) {
  const location = String(row.location || "").toUpperCase();
  const city = cities.find(c=>location.includes(c === "New Delhi" ? "DELHI" : c.toUpperCase()));
  const type = /VAC|OFC/.test(location) ? "OFC / VAC" : "Consular";
  if (!city || !groups.includes(row.category) || (page.city && city !== page.city) ||
      (page.category && page.category !== row.category) || (kind && kind !== type)) return null;
  return {...row,city,kind:type};
}

export function dailyPeaks(rows, page, kind, period, now) {
  const values = new Map();
  for (const row of rows) {
    if (!matchReport(row,page,kind)) continue;
    const seen = Date.parse(row.capturedAt);
    const slots = Number(row.slots ?? row.count);
    if (!Number.isFinite(slots) || slots <= 0) continue;
    if (!row.day && (!Number.isFinite(seen) || seen > now || !row.date || /error|no dates|loading|timeout/i.test(row.date))) continue;
    const date = row.day || istDay(seen);
    values.set(date,Math.max(values.get(date) || 0, slots));
  }
  return Array.from({length:period},(_,i)=>{
    const day = istDay(now - (period-i-1)*86400000);
    return {day,slots:values.get(day)};
  });
}
