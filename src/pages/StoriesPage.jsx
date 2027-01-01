import PageShell from "../components/PageShell";
import { SuccessStories, FeedbackWall } from "../components/Testimonials";

export default function StoriesPage() {
  return <PageShell label="Community feedback" title="Success stories"
    summary="Appointment experiences shared by applicants and selected by our team.">
    <div className="page-width stories-page">
      <SuccessStories full />
      <div className="story-links"><h2>Community reviews</h2><a href="#/feedback">Share your experience →</a></div>
      <FeedbackWall excludeStories />
    </div>
  </PageShell>;
}
