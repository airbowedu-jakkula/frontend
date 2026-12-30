
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import BrandLogo from "./BrandLogo.jsx";

export default function SiteHeader() {
  const location = useLocation();
  const route = location.pathname;

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (window.matchMedia) {
      const mql = window.matchMedia("(prefers-color-scheme: dark)");

      const onChange = (e) => {
        document.documentElement.setAttribute(
          "data-theme",
          e.matches ? "dark" : "light"
        );
      };

      document.documentElement.setAttribute(
        "data-theme",
        mql.matches ? "dark" : "light"
      );

      mql.addEventListener("change", onChange);

      return () => mql.removeEventListener("change", onChange);
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [route]);

  const is = (r) => {
    if (r === "/") return route === "/";
    return route === r || route.startsWith(r + "/");
  };

  const contactActive =
    route.startsWith("/contact") || route.startsWith("/feedback");

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <header className="site-header">
        <div className="container inner">

          <Link className="brand" to="/">
            <BrandLogo size={56} showText={false} />
            <span className="brand-title">
              VisaSlot
              <span style={{ color: "#dc2626" }}>Updates</span>
            </span>
          </Link>

          <nav className="site-nav">
            <Link to="/" className={is("/") ? "on" : ""}>
              Home
            </Link>

            <Link to="/guide" className={is("/guide") ? "on" : ""}>
              Process Guide
            </Link>

            <Link to="/updates" className={is("/updates") ? "on" : ""}>
              Live Slot Updates
            </Link>

            <Link
              to="/vetting"
              className={is("/vetting") ? "on" : ""}
            >
              Social Media Vetting
            </Link>

            <Link
              to="/contact"
              className={`btn sm ${contactActive ? "active-nav-btn" : ""}`}
            >
              📩 Contact &amp; Feedback
            </Link>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              className="mobile-nav-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}

      <div
        className={`mobile-drawer-overlay ${mobileOpen ? "open" : ""}`}
        onClick={closeMobile}
      />

      <div className={`mobile-drawer ${mobileOpen ? "open" : ""}`}>

        <div className="mobile-drawer-head">
          <div className="brand" style={{ fontSize: 18 }}>
            <BrandLogo size={44} showText={false} />
            <span>
              VisaSlot
              <span style={{ color: "#dc2626" }}>Updates</span>
            </span>
          </div>

          <button
            onClick={closeMobile}
            aria-label="Close navigation menu"
            style={{
              background: "transparent",
              border: "none",
              boxShadow: "none",
              fontSize: 14,
              lineHeight: 1,
              width: 24,
              height: 24,
              padding: 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              cursor: "pointer",
              color: "var(--ink)",
            }}
          >
            ✕
          </button>
        </div>

        <nav className="mobile-drawer-nav">

          <Link to="/" className={is("/") ? "on" : ""} onClick={closeMobile}>
            🏠 Home
          </Link>

          <Link
            to="/guide"
            className={is("/guide") ? "on" : ""}
            onClick={closeMobile}
          >
            📋 Process Guide
          </Link>

          <Link
            to="/updates"
            className={is("/updates") ? "on" : ""}
            onClick={closeMobile}
          >
            ⚡ Live Slot Updates
          </Link>

          <Link
            to="/vetting"
            className={is("/vetting") ? "on" : ""}
            onClick={closeMobile}
          >
            🛡️ Social Media Vetting
          </Link>

          <Link
            to="/contact"
            className={`btn ${contactActive ? "on" : ""}`}
            onClick={closeMobile}
            style={{ marginTop: 8 }}
          >
            📩 Contact &amp; Feedback
          </Link>

        </nav>
      </div>
    </>
  );
}
