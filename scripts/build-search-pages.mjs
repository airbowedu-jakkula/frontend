import { availability } from "../src/data/availability.mjs";
﻿import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const dist = new URL("../dist/", import.meta.url);
const home = await readFile(new URL("index.html", dist), "utf8");
const canonical = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!canonical) throw new Error("The homepage needs a canonical URL.");

const posts = JSON.parse(await readFile(new URL("../src/data/blog.json", import.meta.url), "utf8"));
const escapeHtml = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const pages = [
  ...availability.map(page => ({path:page.path.slice(1), title:page.title+" | USA Visa Slots Updates", description:page.summary})),
  { path:"contact/", title:"Contact USA Visa Slots Updates", description:"Request booking assistance or send feedback." },
  { path:"experiences/", title:"Visa interview experiences | USA Visa Slots Updates", description:"Read and share interview experiences by visa category and city in India." },
  { path:"checklists/", title:"Visa document checklists | USA Visa Slots Updates", description:"Download printable biometrics and interview document checklists for visitors, students and workers." },
  { path:"blog/", title:"Visa articles | USA Visa Slots Updates", description:"Search guides to visa interviews, travel and appointments." },
  ...posts.map(post => ({
    path:"blog/" + post.slug + "/",
    title:escapeHtml(post.title) + " | USA Visa Slots Updates",
    description:escapeHtml(post.paragraphs[0].slice(0,160)),
  })),
  {
    path: "updates/",
    title: "US Visa Appointment Slot Updates | Visa Slots Updates",
    description: "Check reported US visa appointment openings in India for B1/B2, F1/F2 and H1B/H4, including OFC and consular appointment updates.",
  },
  {
    path: "guide/",
    title: "US Visa Appointment Booking Guide for India | Visa Slots Updates",
    description: "Learn how the US visa appointment process works in India, from preparing your application to booking biometrics and a consular interview.",
  },
  {
    path: "social-media-vetting/",
    title: "US Visa Social Media Vetting Guide | Visa Slots Updates",
    description: "Read about US visa social media screening and how to prepare your online profile information for your application.",
  },
];

// Render the real React pages so their text is in the HTML before JavaScript runs.
const rendered = new URL("../node_modules/.prerender/", import.meta.url);
await build({
  root: fileURLToPath(new URL("../", import.meta.url)),
  logLevel: "warn",
  build: {
    ssr: "src/prerender.jsx",
    outDir: fileURLToPath(rendered),
    emptyOutDir: true,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: "prerender.mjs" } },
  },
});
const { render } = await import(new URL("prerender.mjs", rendered).href);
const emptyRoot = '<div id="root"></div>';
if (!home.includes(emptyRoot)) throw new Error("The homepage needs an empty root element.");

function withContent(html, path) {
  const content = render(path);
  if (!content.includes("<h1")) throw new Error("No heading was rendered for " + path);
  // Hash routes and rewritten addresses also receive this file. Clear it there so the wrong page never flashes.
  const guard = `<script>if(location.hash.startsWith("#/")||location.pathname.replace(/\\/?$/,"/")!=="${path}")document.getElementById("root").replaceChildren()</script>`;
  return html.replace(emptyRoot, () => '<div id="root">' + content + "</div>" + guard);
}

await writeFile(new URL("index.html", dist), withContent(home, "/"));

for (const { path, title, description } of pages) {
  const directory = new URL(path, dist);
  const url = new URL(path, canonical).href;
  const html = home
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
    .replaceAll(canonical, url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), withContent(html, "/" + path));
}

await rm(rendered, { recursive: true, force: true });

const urls = [canonical, ...pages.map(({ path }) => new URL(path, canonical).href)];
await writeFile(new URL("sitemap.xml", dist), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
  "</urlset>",
  "",
].join("\n"));

await writeFile(new URL("robots.txt", dist), `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", canonical).href}\n`);
