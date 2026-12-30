
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home.jsx";
import UpdatesPage from "./pages/UpdatesPage.jsx";
import GuidePage from "./pages/GuidePage.jsx";
import SocialMediaVettingPage from "./pages/SocialMediaVettingPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import AdminApp from "./admin/AdminApp.jsx";

function ScrollToTop() {
  const { pathname } = window.location;

  // Scroll to top when the application loads.
  // React Router navigation can be handled with useLocation.
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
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
