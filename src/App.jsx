import AvailabilityPage from "./pages/AvailabilityPage";
import { availability } from "./data/availability.mjs";
import CommunityResources from "./pages/CommunityResources";
import { useEffect, useState } from "react";
import StoriesPage from "./pages/StoriesPage";
import BlogPage from "./pages/BlogPage";
import Home from "./pages/Home.jsx";
import UpdatesPage from "./pages/UpdatesPage.jsx";
import GuidePage from "./pages/GuidePage.jsx";
import SocialMediaVettingPage from "./pages/SocialMediaVettingPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import AdminApp from "./admin/AdminApp.jsx";

function currentRoute() {
  const { hash, pathname } = window.location;
  return hash.startsWith("#/") ? hash.slice(1) : pathname.replace(/\/$/, "") || "/";
}

export default function App() {
  const [route, setRoute] = useState(currentRoute());

  useEffect(() => {
    const onHash = () => {
      const next = currentRoute();
      setRoute(next);
      // Scroll to top only on real page changes (hash like "#/feedback"),
      // not on in-page anchors (hash like "#news").
      const anchor = window.location.hash.slice(1);
      if (!anchor || anchor.startsWith("/")) {
        window.scrollTo(0, 0);
      } else {
        // in-page anchor — allow the target page to render first
        setTimeout(() => {
          const el = document.getElementById(anchor);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]');
    if (robots) robots.content = route.startsWith("/admin") ? "noindex, nofollow" : "index, follow";
    const canonical = document.querySelector('link[rel="canonical"]');
    const path = route.replace(/^\/live-updates/, "/updates").replace(/^\/vetting/, "/social-media-vetting").replace(/^\/feedback/, "/contact");
    if (canonical) canonical.href = new URL(path.replace(/\/?$/, "/"), "https://www.usvisaslotsupdate.com").href;
  }, [route]);

  const slots = availability.find(page => page.path === route.replace(/\/?$/, "/"));
  if (slots) return <AvailabilityPage key={slots.slug} page={slots} />;
  if (route.startsWith("/admin")) return <AdminApp />;
  if (route.startsWith("/updates") || route.startsWith("/live-updates")) return <UpdatesPage analytics={route.startsWith("/updates/analytics")} />;
  if (route.startsWith("/stories")) return <StoriesPage />;
  if (route.startsWith("/guide")) return <GuidePage />;
  if (route === "/experiences" || route === "/checklists") return <CommunityResources checklists={route === "/checklists"} />;
  if (route.startsWith("/blog")) return <BlogPage slug={route.split("/")[2]} />;
  if (route.startsWith("/vetting") || route.startsWith("/social-media-vetting"))
    return <SocialMediaVettingPage />;
  if (route.startsWith("/feedback") || route.startsWith("/contact"))
    return <ContactPage initialTab={route.startsWith("/feedback") ? "feedback" : "contact"} />;
  return <Home />;
}
