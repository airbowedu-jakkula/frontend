import { useState } from "react";
import WhatsAppHelp from "./WhatsAppHelp";
import SiteHeader from "./SiteHeader.jsx";
import SiteFooter from "./SiteFooter.jsx";
import FloatingReviews from "./FloatingReviews.jsx";
import ScheduleCallModal from "./ScheduleCallModal.jsx";
import s from "../pages/Home.module.css";
import "./PublicPages.css";
import "./Tracker.css";

export default function PageShell({ children, home, label, title, summary, call, setCall, appointment }) {
  const [localCall, setLocalCall] = useState(null);
  const category = home ? call : localCall;
  const changeCall = home ? setCall : setLocalCall;
  const onCall = () => changeCall("Not Sure / Other");

  return (
    <div className={s.home} id="home-top">
      <SiteHeader onCall={onCall} />
      {home ? children : (
        <main className="public-page">
          <div className="page-intro">
            <div className="page-width">
              <div className={s.kicker}>{label}</div>
              <h1>{title}</h1>
              <p>{summary}</p>
            </div>
          </div>
          {children}
        </main>
      )}
      <WhatsAppHelp {...appointment} />
      <FloatingReviews />
      <SiteFooter onCall={onCall} />
      {category && <ScheduleCallModal isOpen initialCategory={category} onClose={() => changeCall(null)} />}
    </div>
  );
}
