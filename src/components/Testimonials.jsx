import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { formatDate } from "../constants";

function Stars({ n }) {
  if (!n) return null;
  return <div className="stars">{"★".repeat(n)}{"☆".repeat(5 - n)}</div>;
}

export function SuccessStories({ full = false }) {
  const [stories, setStories] = useState(null);

  useEffect(() => {
    apiFetch("/api/feedback?successStory=1")
      .then((d) => setStories(Array.isArray(d) ? d : []))
      .catch(() => setStories(false));
  }, []);

  if (!stories?.length) return full ? <p role="status">{stories === null ? "Loading stories?" : stories === false ? "Unable to load stories. Please try again later." : "No stories have been featured yet."}</p> : null;

  return (
    <div className="stories-grid" id="stories">
          {(full ? stories : stories.slice(0, 3)).map((s) => (
            <div className="quote-card story" key={s._id}>
              <span className="badge-story">Success story</span>
              <Stars n={s.rating} />
              <blockquote>“{s.message}”</blockquote>
              <div className="who">
                {s.name} <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>· {formatDate(s.createdAt)}</span>
              </div>
            </div>
          ))}
    </div>
  );
}

export function FeedbackWall({ excludeStories = false }) {
  const [items, setItems] = useState([]);

  const load = () =>
    apiFetch("/api/feedback")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const reviews = items.filter(item => !excludeStories || !item.isSuccessStory);
  if (!reviews.length) return null;

  return (
    <div className="feedback-grid" style={{ marginTop: 20 }}>
      {reviews.slice(0, 8).map((f) => (
        <div className="quote-card" key={f._id}>
          <Stars n={f.rating} />
          <blockquote>“{f.message}”</blockquote>
          <div className="who">
            {f.name} <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>· {formatDate(f.createdAt)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
