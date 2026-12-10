import { mkdir, readFile, writeFile } from "node:fs/promises";

const dist = new URL("../dist/", import.meta.url);
const home = await readFile(new URL("index.html", dist), "utf8");
const canonical = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!canonical) throw new Error("The homepage needs a canonical URL.");

const pages = [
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

for (const { path, title, description } of pages) {
  const directory = new URL(path, dist);
  const url = new URL(path, canonical).href;
  const html = home
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
    .replace(canonical, url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), html);
}

const urls = [canonical, ...pages.map(({ path }) => new URL(path, canonical).href)];
await writeFile(new URL("sitemap.xml", dist), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
  "</urlset>",
  "",
].join("\n"));

await writeFile(new URL("robots.txt", dist), `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", canonical).href}\n`);
