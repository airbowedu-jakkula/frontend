import { useEffect, useState } from "react";
import { apiFetch, API_URL } from "./api";

export function prepareRows(items) {
  const locations = new Map();
  for (const item of items) {
    const location = item.location?.trim().toUpperCase();
    if (!location || !item.earliestDate || !(Number(item.slots) > 0) ||
        /JanFeb|20162017|error|no dates|loading/i.test(item.earliestDate)) continue;
    const seen = Date.parse(item.lastSeen);
    if (!Number.isFinite(seen) || locations.get(location)?.seen >= seen) continue;
    const url = item.customScreenshot || (item.hasScreenshot !== false && item.screenshotId
      ? API_URL + "/api/updates/" + encodeURIComponent(item.screenshotId) + "/screenshot"
      : item.screenshotUrl);
    locations.set(location, { ...item, location, seen, url, kind: /VAC|OFC/.test(location) ? "OFC / VAC" : "Consular" });
  }
  return [...locations.values()];
}

export default function useSlotReports(interval, enabled = true) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!enabled) return;
    let timer, controller;
    let stopped = false;
    async function load() {
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      setBusy(true);
      try {
        const res = await apiFetch("/api/updates/overview", { signal: controller.signal });
        if (!res?.ok || !res.data) throw new Error("No overview");
        if (!stopped) {
          setResult({ data: res.data, checked: Date.now() });
          setError(false);
        }
      } catch {
        if (!stopped) setError(true);
      } finally {
        clearTimeout(timeout);
        if (!stopped) {
          setBusy(false);
          timer = setTimeout(load, interval);
        }
      }
    }
    load();
    return () => { stopped = true; clearTimeout(timer); controller.abort(); };
  }, [refresh, interval, enabled]);

  return { result, busy, error, refresh: () => setRefresh(n => n + 1) };
}
