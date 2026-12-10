import BrandLogo from "./BrandLogo.jsx";

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo" aria-label="Site Footer">
      <div className="container">
        {/* Main Footer Multi-Column Grid */}
        <div className="footer-top">
          {/* Column 1: Brand, Mission & System Status */}
          <div className="footer-brand-col">
            <a href="#/" className="footer-logo-link" aria-label="VisaSlotUpdates Home">
              <BrandLogo size={52} showText={true} />
            </a>
            <p className="footer-desc">
              Real-time U.S. visa appointment scanner and community intelligence platform for Indian applicants across New Delhi, Mumbai, Chennai, Hyderabad, and Kolkata consular posts and VAC biometrics centers.
            </p>
            <div className="footer-live-badge">
              <span className="pulse-dot"></span>
              <span>24/7 Portal Scanner Active · Live IST Sync</span>
            </div>
            <div className="footer-social-strip">
              <a
                href="https://chat.whatsapp.com/GoMELpPBN8K3IJWwaJfoi3"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-chip whatsapp"
              >
                <span>💬 WhatsApp Alert Groups</span>
              </a>
              <a
                href="https://t.me/visaupdatesB1B2"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-chip telegram"
              >
                <span>✈️ Telegram Channels</span>
              </a>
            </div>
          </div>

          {/* Column 2: Navigation & Intelligence Tools */}
          <div className="footer-col">
            <h4>Live Tracking</h4>
            <ul className="footer-links">
              <li>
                <a href="#/updates">
                  <span className="footer-link-icon">⚡</span>
                  Live Slot Openings Board
                </a>
              </li>
              <li>
                <a href="#wait-times">
                  <span className="footer-link-icon">⏱️</span>
                  Global Wait Times Table
                </a>
              </li>
              <li>
                <a href="#/guide">
                  <span className="footer-link-icon">📋</span>
                  Step-by-Step Process Guide
                </a>
              </li>
              <li>
                <a href="#/social-media-vetting">
                  <span className="footer-link-icon">🛡️</span>
                  5-Year Social Media Vetting
                </a>
              </li>
              <li>
                <a href="#/contact">
                  <span className="footer-link-icon">📞</span>
                  Book 1-on-1 Assistance Call
                </a>
              </li>
              <li>
                <a href="#/feedback">
                  <span className="footer-link-icon">⭐</span>
                  Applicant Reviews &amp; Feedback
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Monitored Visa Classes */}
          <div className="footer-col">
            <h4>Tracked Categories</h4>
            <ul className="footer-links">
              <li>
                <a href="#/updates">
                  <span className="category-pill-tag b1">B1/B2</span>
                  Business &amp; Tourism Visitor
                </a>
              </li>
              <li>
                <a href="#/updates">
                  <span className="category-pill-tag f1">F1/F2</span>
                  Academic Students &amp; SEVIS
                </a>
              </li>
              <li>
                <a href="#/updates">
                  <span className="category-pill-tag h1">H1B/H4</span>
                  Specialty Work &amp; Dependents
                </a>
              </li>
              <li>
                <a href="#/updates">
                  <span className="category-pill-tag l1">L1/L2</span>
                  Intra-Company Transferees
                </a>
              </li>
              <li>
                <a href="#/updates">
                  <span className="category-pill-tag dropbox">Dropbox</span>
                  Interview Waiver Renewals
                </a>
              </li>
              <li>
                <a href="#/updates">
                  <span className="category-pill-tag emerg">Emergency</span>
                  Expedited Appointment Cases
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Government Portals */}
          <div className="footer-col">
            <h4>Official Resources</h4>
            <ul className="footer-links">
              <li>
                <a href="https://www.usvisascheduling.com/" target="_blank" rel="noopener noreferrer">
                  <span>🏛️ USVisaScheduling.com ↗</span>
                </a>
              </li>
              <li>
                <a href="https://ceac.state.gov/genniv/" target="_blank" rel="noopener noreferrer">
                  <span>📝 CEAC DS-160 Form Portal ↗</span>
                </a>
              </li>
              <li>
                <a href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html" target="_blank" rel="noopener noreferrer">
                  <span>📊 State Dept Wait Times ↗</span>
                </a>
              </li>
              <li>
                <a href="https://www.fmjfee.com/" target="_blank" rel="noopener noreferrer">
                  <span>🎓 FMJFee.com (SEVIS I-901) ↗</span>
                </a>
              </li>
              <li>
                <a href="https://ceac.state.gov/CEACStatTracker/Status.aspx" target="_blank" rel="noopener noreferrer">
                  <span>🔍 CEAC Visa Status Tracker ↗</span>
                </a>
              </li>
              <li>
                <a href="https://i94.cbp.dhs.gov/" target="_blank" rel="noopener noreferrer">
                  <span>🛂 Official CBP I-94 Portal ↗</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Middle Legal Disclaimer Bar */}
        <div className="footer-disclaimer-box">
          <div className="disclaimer-badge">IMPORTANT NOTICE</div>
          <p className="disclaimer-text">
            <strong>VisaSlotUpdates is an independent community intelligence and slot tracking initiative.</strong> We are not affiliated with, authorized, or endorsed by the U.S. Department of State, the U.S. Embassy &amp; Consulates in India, VFS Global, or US Travel Docs. All appointment slots are scheduled through official government portals (usvisascheduling.com). Official visa application fees are payable solely through sanctioned banking channels. Information shared on this site is for educational, tracking, and advisory purposes only.
          </p>
        </div>

        {/* Footer Bottom Bar with Copyright & Admin */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <span>© {currentYear} VisaSlotUpdates. All rights reserved.</span>
            <span className="footer-sep">•</span>
            <span>Made for Indian Visa Applicants Worldwide</span>
          </div>
          <div className="footer-bottom-links">
            <a href="#/guide">Process Guide</a>
            <span className="footer-sep">•</span>
            <a href="#/contact">Contact Support</a>
            <span className="footer-sep">•</span>
            <a href="#/feedback">Feedback</a>
            <span className="footer-sep">•</span>
            <a href="#/admin" className="admin-lock-link">
              🔒 Admin Console
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
