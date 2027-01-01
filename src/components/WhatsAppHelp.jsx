import { useEffect, useRef, useState } from "react";
import { APPOINTMENT_CITIES, UPDATE_CATEGORIES, WHATSAPP_HELP } from "../constants";
import "./WhatsAppHelp.css";

export default function WhatsAppHelp({ children, category = "", city = "", prompt }) {
  const dialog = useRef(null);
  const [today, setToday] = useState("");
  const [flexible, setFlexible] = useState(false);
  const [showOffer, setShowOffer] = useState(false);

  useEffect(() => {
    const key = "booking-assistance-clicks";
    let clicks = 0;
    function restore() {
      try { clicks = Number(sessionStorage.getItem(key)) || 0; } catch { /* Local count only. */ }
      displayIfDue();
    }

    function update(count) {
      clicks = count;
      try { sessionStorage.setItem(key, String(count)); } catch { /* Storage disabled. */ }
    }
    function displayIfDue() {
      if (clicks >= 3 && !document.querySelector('dialog[open], [aria-modal="true"]')) {
        update(0);
        setShowOffer(true);
      }
    }
    function countClick(event) {
      if (event.target.closest(".booking-offer, .wa-help, dialog, [aria-modal=true]") ||
          document.querySelector('dialog[open], [aria-modal="true"]')) return;
      // A label also generates a second click on its associated control.
      const label = event.target.closest("label");
      if (label?.control && label.control !== event.target) return;
      update(clicks + 1);
      const link = event.target.closest("a[href]");
      if (link && !link.hasAttribute("download") &&
          (!link.target || link.target === "_self") && !event.ctrlKey && !event.metaKey &&
          link.origin === location.origin && link.pathname !== location.pathname) return;
      displayIfDue();
    }
    restore();
    window.addEventListener("pageshow", restore);
    document.addEventListener("click", countClick, true);
    return () => {
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("click", countClick, true);
    };
  }, []);

  useEffect(() => {
    if (prompt) open(prompt.visa, prompt.place);
  }, [prompt]);

  function open(visa, place) {
    setShowOffer(false);
    const fields = dialog.current.querySelector("form").elements;
    fields.namedItem("visa").value = visa;
    fields.namedItem("city").value = place;
    setToday(new Date().toLocaleDateString("sv-SE"));
    dialog.current.showModal();
  }

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = fields.get("contactName").trim();
    const destination = fields.get("destination").trim();
    const date = flexible ? "Flexible" :
      new Date(fields.get("travel") + "T12:00:00").toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric",
      });
    const text = [
      "Hello, I need help booking a U.S. visa appointment.",
      "",
      ...(name ? ["Name: " + name] : []),
      "Visa category: " + fields.get("visa"),
      "Preferred appointment city: " + fields.get("city"),
      ...(destination ? ["U.S. destination: " + destination] : []),
      "Planned travel date: " + date,
      "",
      "Could you help me find a suitable appointment?",
    ].join("\n");
    window.open(WHATSAPP_HELP + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
    dialog.current.close();
  }

  return <>
    {showOffer && (
      <aside className="booking-offer" aria-label="Slot booking assistance">
        <button type="button" aria-haspopup="dialog" onClick={() => open(category, city)}>
          Need help booking a visa slot?
          <span>Get booking assistance &rarr;</span>
        </button>
        <button type="button" aria-label="Dismiss booking assistance" onClick={() => setShowOffer(false)}>&times;</button>
      </aside>
    )}
    <button type="button" className="wa-help" aria-label="Get help on WhatsApp" aria-haspopup="dialog" onClick={() => open(category, city)}>{children}</button>
    <dialog ref={dialog} className="wa-enquiry" aria-labelledby="wa-heading">
      <form onSubmit={submit}>
        <header><h2 id="wa-heading">Looking for booking assistance?</h2>
          <button type="button" aria-label="Close" onClick={() => dialog.current.close()}>×</button>
        </header>
        <label>Your name (optional)
          <input name="contactName" autoComplete="name" maxLength={70} placeholder="First name" />
        </label>
        <label>Visa category
          <select key={category} name="visa" defaultValue={category} required>
            <option value="">Choose a category</option>
            {UPDATE_CATEGORIES.map(code => <option key={code}>{code}</option>)}
          </select>
        </label>
        <label>Preferred appointment city in India
          <select key={city} name="city" defaultValue={city} required>
            <option value="">Choose a city</option>
            {APPOINTMENT_CITIES.map(name => <option key={name}>{name}</option>)}
            <option>Any city</option>
          </select>
        </label>
        <label>U.S. destination (optional)
          <input name="destination" maxLength={80} placeholder="City or state" />
        </label>
        <label>Planned travel date
          <input name="travel" type="date" min={today} disabled={flexible} required={!flexible} />
        </label>
        <label><input type="checkbox" checked={flexible} onChange={e => setFlexible(e.target.checked)} /> My travel date is flexible</label>
        <small>You can review and edit your message in WhatsApp before sending.</small>
        <button type="submit">Continue to WhatsApp →</button>
      </form>
    </dialog>
  </>;
}
