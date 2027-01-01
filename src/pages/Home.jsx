import { FeaturedBlogs } from "./BlogPage";
import { useEffect, useState } from "react";
import useSlotReports, { prepareRows } from "../useSlotReports";
import { CHANNELS_DATA } from "../components/CommunityChannelsWidget.jsx";
import PageShell from "../components/PageShell.jsx";
import GlobalWaitTimes from "../components/GlobalWaitTimes.jsx";
import NewsFeed from "../components/NewsFeed.jsx";
import { SuccessStories } from "../components/Testimonials.jsx";
import s from "./Home.module.css";

const visas = [
  { code: "B1/B2", name: "Visitor visa", image: "b1-b2-tourism", description: "Tourism, family visits and business travel." },
  { code: "F1/F2", name: "Student visa", image: "f1-f2-students", description: "Students and their dependents." },
  { code: "H1B/H4", name: "Work visa", image: "h1-h4-work", description: "Skilled workers and their dependents." },
];

const seenAt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  hour12: true, timeZone: "Asia/Kolkata",
});

function CategoryPicker({ value, onChange, all = false }) {
  const codes = visas.map(v => v.code);
  if (all) codes.unshift("All visas");
  return (
    <div className={s.picker} role="group" aria-label={all ? "Filter slot reports" : "Select community"}>
      {codes.map(code => (
        <button key={code} aria-pressed={code === value} onClick={() => onChange(code)}>{code}</button>
      ))}
    </div>
  );
}

function SlotReports() {
  const [category, setCategory] = useState("All visas");
  const { result, error, refresh } = useSlotReports(30000);
  const rows = result && visas.flatMap(({ code }) => {
    if (category !== "All visas" && category !== code) return [];
    const latest = prepareRows(result.data[code] || []).sort((a, b) => b.seen - a.seen);
    return latest.slice(0, category === "All visas" ? 1 : 3).map(row => ({ ...row, code }));
  }).sort((a, b) => b.seen - a.seen);
  return (
    <section className={s.board} aria-label="Recent slot reports">
      <div className={s.boardTitle}>
        <h2>Recent slot reports</h2>
        <a href="/updates/">View all →</a>
      </div>
      <div className={s.boardBody}>
        <CategoryPicker all value={category} onChange={setCategory} />
        <div aria-live="polite">
          {error && <p className={s.notice}>{result ? "Showing earlier results. Refresh failed." : "Reports are temporarily unavailable."}
            <button onClick={refresh}>Retry</button></p>}
          {!error && !rows?.length && <p className={s.notice}>{result ? "No recent reports for this selection." : "Checking recent reports…"}</p>}
          {rows?.map(row => (
            <div className={s.report} key={row.code + row.location}>
              <span className={s.tag} data-visa={row.code}>{row.code}</span>
              <div><strong>{row.location}</strong>
                <time dateTime={row.lastSeen}>{seenAt.format(new Date(row.lastSeen))} IST</time>
              </div>
              <b>{String(row.earliestDate).replace(",", "")}</b>
            </div>
          ))}
        </div>
        <p className={s.note}>Availability can change. Confirm dates on the official portal.</p>
      </div>
    </section>
  );
}

function Communities() {
  const [category, setCategory] = useState(visas[0].code);
  const channel = CHANNELS_DATA.find(item => item.category === category);
  return (
    <section className={s.community} id="communities">
      <div className={s.wrap}>
        <h2>Join a free visa community</h2>
        <p>Choose your visa category and follow appointment updates on your preferred app.</p>
        <CategoryPicker value={category} onChange={setCategory} />
        <div className={s.actions}>
          <a href={channel.whatsappUrl} target="_blank" rel="noopener noreferrer" className={s.primary}>Join WhatsApp</a>
          <a href={channel.telegramUrl} target="_blank" rel="noopener noreferrer" className={s.outline}>Join Telegram</a>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [call, setCall] = useState(null);
  const [wait, setWait] = useState(() => location.hash === "#wait-times");
  const onCall = () => setCall("Not Sure / Other");
  useEffect(() => {
    function revealWaitTimes() {
      if (location.hash === "#wait-times") setWait(true);
    }
    if (["#wait-times", "#help", "#communities", "#faq"].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
    window.addEventListener("hashchange", revealWaitTimes);
    return () => window.removeEventListener("hashchange", revealWaitTimes);
  }, []);

  return (
    <PageShell home call={call} setCall={setCall}>
      <main>
        <section className={s.hero}>
          <div className={s.wrap}>
            <div>
              <div className={s.kicker}>U.S. visa appointments in India</div>
              <h1>Find a date that<br /> fits <span>your plans.</span></h1>
              <p>Check recent U.S. visa openings in India, join a free community or get help booking your appointment.</p>
              <div className={s.actions}>
                <button className={s.primary} onClick={onCall}>Get booking help →</button>
                <a className={s.outline} href="#communities">Join free community</a>
              </div>
            </div>
            <SlotReports />
          </div>
        </section>
        <section className={s.categories}>
          <div className={s.wrap}>
            <div className={s.heading}>
              <h2>Choose your visa category</h2>
              <a href="#communities">Free communities →</a>
            </div>
            <p>Choose a guide for application steps, checklists and booking help.</p>
            <div className={s.grid}>
              {visas.map(v => (
                <article key={v.code} className={s.card}>
                  <img src={"/" + v.image + ".jpg"} alt="" width="1376" height="768" loading="lazy" />
                  <div>
                    <h3><span className={s.tag} data-visa={v.code}>{v.code}</span>{v.name}</h3>
                    <p>{v.description}</p>
                    <a href={"/guide/?visa=" + encodeURIComponent(v.code)} aria-label={"View visa guide for " + v.code}>View visa guide &rarr;</a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className={s.help} id="help">
          <div className={s.wrap}>
            <div>
              <div className={s.kicker}>Booking assistance</div>
              <h2>Beyond alerts. Complete booking assistance.</h2>
              <p>Planning a first appointment or looking for an earlier date? Tell our team which cities and dates work for you.</p>
              <button className={s.primary} onClick={onCall}>Request a callback</button>
            </div>
            <div>
              <h3>How it works</h3>
              <ol>
                <li>Share your category and preferred dates.</li>
                <li>We look for matching openings.</li>
                <li>Our team guides you through booking.</li>
              </ol>
            </div>
          </div>
        </section>
        <Communities />
        <div className={s.resources}>
          <div className={s.wrap}>
            <button aria-expanded={wait} onClick={() => setWait(!wait)}>Compare wait times {wait ? "−" : "+"}</button>
            <a href="/guide/">Explore the visa guide →</a>
            <a href="/social-media-vetting/">Social media vetting →</a>
          </div>
        </div>
        {wait && <GlobalWaitTimes />}
        <FeaturedBlogs />
        <NewsFeed />
        <section id="community-feedback" className={s.feedback}>
          <div className={s.wrap}>
            <div>
              <h2>Community feedback</h2>
              <p>Did an update help you find a slot? Tell us what worked and what we could improve.</p>
            </div>
            <div className="story-links"><a href="#/stories">Success stories →</a><a className={s.primary} href="#/feedback">Share feedback →</a></div>
          </div>
          <SuccessStories />
        </section>
        <section className={s.faq} id="faq">
          <div className={s.wrap}>
            <h2>Frequently asked questions</h2>
            <details><summary>Are community updates free?</summary><p>Yes. Choose your visa category and join our WhatsApp or Telegram community for free.</p></details>
            <details><summary>Is a reported date still available?</summary><p>Each report shows when a date was seen. Slots can fill quickly, so confirm availability on the official scheduling portal.</p></details>
            <details><summary>Can your team guarantee an appointment?</summary><p>No. We can help you look for openings and guide you through booking. The consulate controls availability.</p></details>
          </div>
        </section>
      </main>
    </PageShell>
  );
}
