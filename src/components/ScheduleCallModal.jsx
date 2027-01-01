import { useState, useEffect, useRef } from "react";
import { WHATSAPP_HELP } from "../constants";
import { apiFetch } from "../api";

const CATEGORY_OPTIONS = [
  { value: "B1/B2", label: "B1 / B2 (Tourist & Business)" },
  { value: "F1/F2", label: "F1 / F2 (Student Visa)" },
  { value: "H1B/H4", label: "H1B / H4 (Specialty Work)" },
  { value: "Not Sure / Other", label: "Not Sure / Directly Contact Us" },
];

const TIME_OPTIONS = [
  { value: "Morning (9 AM - 12 PM)", label: "Morning (9 AM - 12 PM)" },
  { value: "Afternoon (12 PM - 4 PM)", label: "Afternoon (12 PM - 4 PM)" },
  { value: "Evening (4 PM - 8 PM)", label: "Evening (4 PM - 8 PM)" },
  { value: "Urgent / Call ASAP", label: "⚡ Urgent — Call as soon as possible" },
];

const CITY_OPTIONS = [
  { value: "Any Location", label: "Any Location" },
  { value: "Hyderabad", label: "Hyderabad" },
  { value: "Chennai", label: "Chennai" },
  { value: "Delhi", label: "Delhi" },
  { value: "Mumbai", label: "Mumbai" },
  { value: "Kolkata", label: "Kolkata" },
];

function CustomSelect({ id, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const selected = options.find((opt) => opt.value === value) || options[0];

  return (
    <div className="custom-select-wrap" ref={wrapRef}>
      <button
        type="button"
        id={id}
        className={`custom-select-trigger ${open ? "open" : ""}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="custom-select-value">{selected?.label}</span>
        <span className="custom-select-chevron" aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className="custom-select-menu" role="listbox" aria-labelledby={id}>
          {options.map((opt) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`custom-select-option ${opt.value === value ? "selected" : ""}`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ScheduleCallModal({ isOpen, onClose, initialCategory = "B1/B2" }) {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    category: initialCategory,
    preferredTime: "Morning (9 AM - 12 PM)",
    targetCity: "Any Location",
    message: "",
  });

  const [status, setStatus] = useState("idle"); // 'idle' | 'sending' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState("");
  const [redirectUrl, setRedirectUrl] = useState("");

  // Sync initialCategory when modal opens
  useEffect(() => {
    if (isOpen && initialCategory) {
      setForm((prev) => ({
        ...prev,
        category:
          initialCategory === "ALL" || initialCategory === "Not Sure / Other" || initialCategory === "Other"
            ? "Not Sure / Other"
            : initialCategory,
      }));
    }
    if (isOpen) {
      setStatus("idle");
      setErrorMessage("");
      setRedirectUrl("");
    }
  }, [isOpen, initialCategory]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.mobile.trim()) {
      setErrorMessage("Please enter both your name and phone number.");
      return;
    }

    setStatus("sending");
    setErrorMessage("");

    // Prepare WhatsApp message text
    const textLines = [
      "Hi, I would like to schedule a Visa Slot Booking Assistance Call.",
      "",
      "*Applicant Details:*",
      `• Name: ${form.name.trim()}`,
      `• Phone: ${form.mobile.trim()}`,
      `• Visa Category: ${form.category}`,
      `• Preferred Time to Call: ${form.preferredTime}`,
      `• Target Location: ${form.targetCity}`,
    ];

    if (form.message.trim()) {
      textLines.push(`• Comments: ${form.message.trim()}`);
    }

    textLines.push("", "_Sent from usvisaslotsupdate.com_");
    const waUrl = `${WHATSAPP_HELP}?text=${encodeURIComponent(textLines.join("\n"))}`;
    setRedirectUrl(waUrl);

    try {
      // 1. Notify admin via backend (email + DB record + queue alert)
      await apiFetch("/api/contacts/schedule-call", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          mobile: form.mobile.trim(),
          category: form.category,
          preferredTime: form.preferredTime,
          targetCity: form.targetCity,
          message: form.message.trim(),
        }),
      });

      setStatus("success");

      // 2. Automatically redirect user to WhatsApp with pre-filled details
      setTimeout(() => {
        window.open(waUrl, "_blank") || (window.location.href = waUrl);
      }, 300);
    } catch (err) {
      setStatus("idle");
      setErrorMessage("We couldn't confirm your callback request. Please try again or contact us on WhatsApp.");
    }
  };

  return (
    <div className="schedule-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="schedule-modal-content" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="schedule-modal-close"
          onClick={onClose}
          aria-label="Close Schedule Call Dialog"
        >
          ✕
        </button>

        {status === "success" ? (
          <div className="schedule-modal-success">
            <div className="success-icon-badge">✓</div>
            <h3>Details Sent to Admin!</h3>
            <p className="success-desc">
              Thank you, <strong>{form.name}</strong>. Your callback request has been logged and sent to our admin team. Opening WhatsApp directly to start your booking consultation...
            </p>
            <div className="success-meta-box">
              <div><strong>Category:</strong> {form.category}</div>
              <div><strong>Preferred Time:</strong> {form.preferredTime}</div>
              <div><strong>Location:</strong> {form.targetCity}</div>
            </div>
            {redirectUrl && (
              <a
                href={redirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-modal-open-wa"
              >
                💬 Open WhatsApp Chat Directly
              </a>
            )}
            <button type="button" className="btn-modal-done" onClick={onClose} style={{ marginTop: 12 }}>
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="schedule-modal-header">
              <div className="schedule-modal-tag">
                <span className="live-dot"></span> Priority Booking Assistance
              </div>
              <h2 className="schedule-modal-title">Schedule Call Directly</h2>
              <p className="schedule-modal-subtitle">
                Enter your details below. Your request will be sent to the admin and you will be connected directly on WhatsApp for immediate slot booking assistance.
              </p>
            </div>

            {errorMessage && <div className="schedule-modal-error" role="alert">
              {errorMessage} {redirectUrl && <a href={redirectUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>}
            </div>}

            <form onSubmit={handleSubmit} className="schedule-modal-form">
              <div className="form-row-two">
                <div className="form-group">
                  <label htmlFor="client-name">
                    Name <span className="req">*</span>
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange("name")}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="client-mobile">
                    Phone Number <span className="req">*</span>
                  </label>
                  <input
                    id="client-mobile"
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={form.mobile}
                    onChange={handleChange("mobile")}
                  />
                </div>
              </div>

              <div className="form-row-two">
                <div className="form-group">
                  <label htmlFor="client-category">
                    Visa Category <span className="req">*</span>
                  </label>
                  <CustomSelect
                    id="client-category"
                    value={form.category}
                    options={CATEGORY_OPTIONS}
                    onChange={(val) => setForm((f) => ({ ...f, category: val }))}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="client-time">Preferred Time to Call</label>
                  <CustomSelect
                    id="client-time"
                    value={form.preferredTime}
                    options={TIME_OPTIONS}
                    onChange={(val) => setForm((f) => ({ ...f, preferredTime: val }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="client-city">Target Location</label>
                <CustomSelect
                  id="client-city"
                  value={form.targetCity}
                  options={CITY_OPTIONS}
                  onChange={(val) => setForm((f) => ({ ...f, targetCity: val }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="client-message">Comments / Requirements</label>
                <textarea
                  id="client-message"
                  rows="2"
                  placeholder="e.g. Need appointment before December for urgent travel or intake..."
                  value={form.message}
                  onChange={handleChange("message")}
                />
              </div>

              <div className="schedule-modal-footer">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={onClose}
                  disabled={status === "sending"}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-submit"
                  disabled={status === "sending"}
                >
                  {status === "sending" ? "Connecting to WhatsApp…" : "💬 Send & Connect on WhatsApp"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
