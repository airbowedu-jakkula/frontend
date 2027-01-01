import PageShell from "../components/PageShell.jsx";
import ContactForm from "../components/ContactForm.jsx";
import FeedbackForm from "../components/FeedbackForm.jsx";
import { FeedbackWall } from "../components/Testimonials.jsx";

export default function ContactPage({ initialTab }) {
  const feedback = initialTab === "feedback";
  return (
    <PageShell label="Help & support" title={feedback ? "Community feedback" : "How can we help?"}
      summary={feedback ? "Share your experience with our team or read what other applicants have shared."
        : "Ask about appointment openings, booking assistance or joining a free community."}>
      <section className="page-width support-page">
        <nav className="page-switch" aria-label="Support options">
          <a href="#/contact" aria-current={!feedback ? "page" : undefined}>Contact us</a>
          <a href="#/feedback" aria-current={feedback ? "page" : undefined}>Feedback</a>
        </nav>
        <div className="support-grid">
          {feedback ? <FeedbackForm /> : <ContactForm />}
          <aside className="support-aside">
            <h2>{feedback ? "Before you post" : "What to include"}</h2>
            <p>{feedback ? "Approved reviews appear publicly. Leave out contact details, application numbers and private documents."
              : "Tell us your visa category, preferred cities and the dates that work for you. Please leave out passwords, passport numbers and security answers."}</p>
            <a href="/updates/">Check slot reports →</a>
            <a href="/#communities">Join a free community →</a>
            <a href="/guide/">Read the visa guide →</a>
          </aside>
        </div>
        {feedback && <FeedbackWall />}
      </section>
    </PageShell>
  );
}
