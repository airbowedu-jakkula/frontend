import { useRef, useState } from "react";
import { apiFetch } from "../api";
import { formatDate } from "../constants";
import "./FloatingReviews.css";

const listing = import.meta.env.VITE_GOOGLE_REVIEWS_URL?.trim();
const hasListing = /^https:\/\/(?:maps\.app\.goo\.gl|g\.page|(?:www\.|maps\.)?google\.(?:com|co\.in))\//i.test(listing);

export default function FloatingReviews() {
  const dialog = useRef(null);
  const [reviews, setReviews] = useState(null);

  async function open() {
    dialog.current.showModal();
    setReviews(null);
    try {
      const data = await apiFetch("/api/feedback");
      setReviews(Array.isArray(data) ? data.slice(0, 3) : false);
    } catch {
      setReviews(false);
    }
  }

  return <>
    <button className="review-launch" aria-haspopup="dialog" onClick={open}>
      <span aria-hidden="true">★</span>{hasListing ? "Google Reviews" : "Reviews"}
    </button>
    <dialog ref={dialog} className="review-sheet" aria-label="Reviews"
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div>
        <header><strong>Reviews</strong>
          <button aria-label="Close reviews" onClick={() => dialog.current.close()}>×</button>
        </header>
        {hasListing && <a className="google-link" href={listing} target="_blank" rel="noopener noreferrer">Read Google Reviews ↗</a>}
        <h3>Community feedback</h3>
        <small>Submitted on USA Visa Slots Updates</small>
        {!reviews?.length && <p role="status">{reviews === null ? "Loading reviews…" : reviews === false ? "Reviews are temporarily unavailable." : "No reviews published yet. Share your experience with us."}</p>}
        {reviews && reviews.map(item => <article key={item._id}>
          <strong>{item.name}</strong> · <small>{formatDate(item.createdAt)}</small>
          {item.rating > 0 && <div className="review-rating" aria-label={item.rating + " out of 5 stars"}>{"★".repeat(Math.min(5,item.rating))}</div>}
          <p>{item.message}</p>
        </article>)}
        <a href="#/feedback" onClick={() => dialog.current.close()}>Leave website feedback →</a>
      </div>
    </dialog>
  </>;
}
