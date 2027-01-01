import "./OpeningHistory.css";

export default function OpeningHistory() {
  const year = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", year: "numeric" }).format(new Date()));
  return <section className="opening-history">
    <div className="history-links">
      <h2>Official appointment data | {year - 2}–{year}</h2>
      <p>We could not verify a public U.S. government archive of daily slot openings for these three years. A year-by-year comparison is unavailable. This does not mean no slots opened.</p>
      <p>The State Department reports interview wait times. Visa issuance statistics count visas issued. Neither measure gives the dates when appointments were released.</p>
      <a href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html" target="_blank" rel="noopener noreferrer">Official wait times ↗</a>
      <a href="https://in.usembassy.gov/visas/" target="_blank" rel="noopener noreferrer">U.S. Embassy in India ↗</a>
      <a href="https://www.usvisascheduling.com/" target="_blank" rel="noopener noreferrer">Appointment portal ↗</a>
    </div>
  </section>;
}
