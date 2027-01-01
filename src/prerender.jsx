import { renderToString } from "react-dom/server";
import App from "./App.jsx";

// Build-time only: renders the public page at a path to HTML.
// Effects do not run here, so live data stays in its loading state.
export function render(path) {
  const location = new URL(path, "https://www.usvisaslotsupdate.com");
  const matchMedia = () => ({ matches: false });
  Object.assign(globalThis, { location, matchMedia, window: { location, matchMedia } });
  try {
    return renderToString(<App />);
  } finally {
    for (const name of ["location", "matchMedia", "window"]) delete globalThis[name];
  }
}
