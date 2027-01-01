import s from "../pages/Home.module.css";

export default function SiteFooter({ onCall }) {
  return (
    <footer className={s.footer}>
      <div className={s.wrap}>
        <div className={s.footerGrid}>
          <div className={s.footerIntro}>
            <a href="/" className={s.brand}>
              <img src="/brand-logo.png" alt="" width="48" height="48" />
              USA Visa Slots Updates
            </a>
            <p>U.S. visa appointment updates and booking assistance across India.</p>
            <button onClick={onCall}>Request a callback →</button>
          </div>
          <nav aria-label="Visa resources">
            <h3>Explore</h3>
            <a href="/updates/">Slot updates</a>
            <a href="/guide/">Visa process guide</a>
            <a href="/blog/">Blogs</a>
            <a href="/#wait-times">Wait times</a>
            <a href="/social-media-vetting/">Social media vetting</a>
          </nav>
          <nav aria-label="Help and community">
            <h3>Get support</h3>
            <a href="/#help">Booking help</a>
            <a href="/#communities">Free communities</a>
            <a href="/#faq">FAQs</a>
            <a href="#/stories">Success stories</a>
            <a href="#/feedback">Feedback</a>
            <a href="#/contact">Contact us</a>
          </nav>
          <nav aria-label="Official visa links" className={s.official}>
            <h3>Official resources</h3>
            <a href="https://www.usvisascheduling.com/">Appointment portal ↗</a>
            <a href="https://ceac.state.gov/genniv/">DS-160 form ↗</a>
            <a href="https://ceac.state.gov/CEACStatTracker/Status.aspx">Visa status ↗</a>
          </nav>
        </div>
        <div className={s.footerBase}>
          <span>© {new Date().getFullYear()} USA Visa Slots Updates</span>
          <span>Independent service. No affiliation with the U.S. government.</span>
          <div className={s.footerLinks}>
            <a href="/privacy.html">Privacy policy</a>
            <a href="/#/admin">
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="10" width="16" height="12" rx="3" />
                <path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v3" />
              </svg>
              Admin Login
            </a>
          </div>
          <button onClick={() => window.scrollTo(0, 0)}>Back to top ↑</button>
        </div>
      </div>
    </footer>
  );
}
