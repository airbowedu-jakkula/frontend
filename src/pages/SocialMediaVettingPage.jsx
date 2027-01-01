import PageShell from "../components/PageShell.jsx";

const steps = [
  ["Check the form", "Read the question on your application. Check the platforms listed and the period it covers."],
  ["Gather your handles", "For each listed platform you used in the past five years, look up the usernames you used, including earlier handles."],
  ["Review your answers", "Check spelling and account names before submitting. Follow the instructions for your visa category and appointment location."],
];

const questions = [
  ["What is a social media identifier?", "It is the username or handle you use on a platform. For example, if your profile shows @example_user, look for that username when checking your records."],
  ["What if I used more than one account?", "Check every account you used on the listed platforms during the requested period. Include each applicable identifier as directed by the form."],
  ["What if I have never used social media?", "The State Department explains that applicants who have never used social media can select “None” where that option is offered."],
  ["Do I need to provide passwords?", "No. A username identifies your account. Keep passwords and verification codes private."],
  ["Do my profiles need to be public?", "Visibility instructions depend on visa category. Check the latest Department of State notices and your consulate’s instructions before your interview."],
  ["What if the consulate asks for more information?", "Read the request carefully and respond through the channel the consulate specifies. If the instructions are unclear, contact the issuing post."],
];

export default function SocialMediaVettingPage() {
  return (
    <PageShell label="Application guide" title="Social media vetting"
      summary="Prepare your social media details for a U.S. visa application and check which instructions apply to you.">
      <section className="page-width vetting-guide">
        <h2>Prepare your answers</h2>
        <ol className="prep-steps">
          {steps.map(([heading, text], i) => (
            <li key={heading}><span>0{i + 1}</span><h3>{heading}</h3><p>{text}</p></li>
          ))}
        </ol>
        <div className="support-grid">
          <div className="questions">
            <h2>Common questions</h2>
            {questions.map(([question, answer]) => (
              <details key={question}><summary>{question}</summary><p>{answer}</p></details>
            ))}
          </div>
          <aside className="support-aside">
            <h2>Official guidance</h2>
            <p>Use these U.S. Department of State resources to check current requirements.</p>
            <a href="https://travel.state.gov/content/dam/visas/Enhanced%20Vetting/CA%20-%20FAQs%20on%20Social%20Media%20Collection%20-%206-4-2019%20%28v.2%29.pdf">Social media questions (PDF) ↗</a>
            <a href="https://travel.state.gov/en/newsroom/visas/2026/announcement-of-expanded-screening-and-vetting-for-visa-applicants.html">Online presence review notice ↗</a>
            <a href="https://ceac.state.gov/genniv/">Open the DS-160 form ↗</a>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
