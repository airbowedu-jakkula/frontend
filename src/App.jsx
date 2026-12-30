import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Home from "./pages/Home.jsx";
import UpdatesPage from "./pages/UpdatesPage.jsx";
import GuidePage from "./pages/GuidePage.jsx";
import SocialMediaVettingPage from "./pages/SocialMediaVettingPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import AdminApp from "./admin/AdminApp.jsx";

const SITE_URL = "https://www.usvisaslotsupdate.com";

// Second addresses that should point to the main page
const CANONICAL_PATHS = {
  "/live-updates": "/updates",
  "/social-media-vetting": "/vetting",
  "/feedback": "/contact",
};

function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top on every page change
    window.scrollTo(0, 0);

    // Remove trailing slash, except on the homepage
    const path = pathname.replace(/\/+$/, "") || "/";

    // Set the canonical tag
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = `${SITE_URL}${CANONICAL_PATHS[path] || path}`;

    // Keep admin pages out of search results
    const robots = document.querySelector('meta[name="robots"]');
    if (robots) {
      const isAdmin = path === "/admin" || path.startsWith("/admin/");
      robots.content = isAdmin ? "noindex, nofollow" : "index, follow";
    }
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteEffects />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/updates" element={<UpdatesPage />} />
        <Route path="/live-updates" element={<UpdatesPage />} />

        <Route path="/guide" element={<GuidePage />} />

        <Route path="/vetting" element={<SocialMediaVettingPage />} />
        <Route path="/social-media-vetting" element={<SocialMediaVettingPage />} />

        <Route
          path="/feedback"
          element={<ContactPage initialTab="feedback" />}
        />
        <Route
          path="/contact"
          element={<ContactPage initialTab="contact" />}
        />

        <Route path="/admin/*" element={<AdminApp />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}