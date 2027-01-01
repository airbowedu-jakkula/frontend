import { useEffect, useRef, useState } from "react";
import s from "../pages/Home.module.css";

export default function SiteHeader({ onCall }) {
  const header = useRef(null);
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(null);
  const route = location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname + location.hash;
  function close() {
    setPanel(null);
    setOpen(false);
  }

  useEffect(() => {
    function outside(event) {
      if (!header.current?.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("hashchange", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("hashchange", close);
    };
  }, []);

  function escape(event) {
    if (event.key !== "Escape") return;
    if (panel) {
      header.current.querySelector('[aria-controls="' + panel + '"]').focus();
      setPanel(null);
    } else if (open) {
      close();
      header.current.querySelector('[aria-controls="home-nav"]').focus();
    }
  }

  function link(href, label) {
    const current = route.replace(/\/$/, "") === href.replace(/^\/#\//, "/").replace(/\/$/, "");
    return <a key={href} href={href} aria-current={current ? "page" : undefined} onClick={close}>{label}</a>;
  }

  function dropdown(id, label, children) {
    const assistance = id === "assistance";
    return (
      <div className={assistance ? s.assistance : s.group}>
        <button className={assistance ? s.primary : s.trigger} aria-expanded={panel === id}
          aria-controls={id} onClick={() => {
            if (assistance) setOpen(false);
            setPanel(panel === id ? null : id);
          }}>{label}</button>
        <div id={id} className={s.dropdown} hidden={panel !== id}>{children}</div>
      </div>
    );
  }

  return (
    <header ref={header} className={s.header} onKeyDown={escape}>
      <a className={s.brand} href="/" onClick={close}><img width="53" height="53" src="/brand-logo.png" alt="" />USA Visa Slots Updates</a>
      <button className={s.menu} aria-expanded={open} aria-controls="home-nav" aria-label="Menu"
        onClick={() => { setPanel(null); setOpen(!open); }}>{open ? "×" : "☰"}</button>
      <nav id="home-nav" className={open ? s.expanded : ""} aria-label="Main">
        {link("/", "Home")}
        {dropdown("slot-links", "Slot Updates", <>
          {link("/updates/", "Recent Slots")}
          {link("/#/updates/analytics", "Visa Analytics")}
        </>)}
        {dropdown("resource-links", "Resources", <>
          {link("/guide/", "Visa Guide")}
          {link("/blog/", "Blogs")}
          {link("/experiences/", "Interview Experiences")}
          {link("/checklists/", "Document Checklists")}
          {link("/#/stories", "Success Stories")}
        </>)}
        {link("/#communities", "Communities")}
      </nav>
      {dropdown("assistance", "Get Assistance", <>
        {link("/#help", "Booking Help")}
        <button onClick={() => { close(); onCall(); }}>Request a Call</button>
      </>)}
    </header>
  );
}
