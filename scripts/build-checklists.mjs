import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { sections, reminder, indiaUrl } from "../src/data/documentSections.mjs";
const puppeteer = createRequire(import.meta.url)("../../backend/node_modules/puppeteer");
const lists = JSON.parse(readFileSync(new URL("../src/data/checklists.json", import.meta.url)));
const browser = await puppeteer.launch({pipe:true, executablePath:process.env.CHROME_PATH});
try {
  const page = await browser.newPage();
  for (const item of lists) {
    await page.setContent(`<!doctype html><html lang="en"><title>${item.category} document checklist</title>
    <style>
    @page{size:A4;margin:15mm}
    body{margin:0;color:#153452;font:11pt/1.4 "Segoe UI",sans-serif}
    header{border-bottom:2px solid #007568;padding-bottom:10px;font-size:10pt;font-weight:600;letter-spacing:1px}
    h1{font-size:20pt;margin:16px 0 6px}
    h2{font-size:13pt;color:#006c61;margin:18px 0 5px}
    p,footer{font-size:10pt;color:#45607a;margin:0}
    div{display:flex;gap:11px;padding:6px 0;border-bottom:1px solid #dce6ef;break-inside:avoid}
    div:before{content:"";flex:none;width:14px;height:14px;border:1px solid #007568;margin-top:3px}
    footer{margin-top:20px}a{color:#006c61}
    </style><header>USA VISA SLOTS UPDATES &nbsp; / &nbsp; DOCUMENT CHECKLIST</header>
    <h1>${item.category} &middot; ${item.title}</h1><p>${reminder}</p>
    ${sections(item).map(([title,rows])=>`<h2>${title}</h2>${rows.map(row=>`<div>${row}</div>`).join("")}`).join("")}
    <footer>Official guidance &nbsp; <a href="${indiaUrl}">U.S. Embassy in India</a> &nbsp; / &nbsp; <a href="${item.url}">U.S. Department of State</a></footer></html>`);
    const pdf = Buffer.from(await page.pdf({preferCSSPageSize:true}));
    if (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length !== 1) throw Error(item.category);
    const filename = "checklist-"+item.category.replace(/[^a-z0-9]/gi,"")+".pdf";
    writeFileSync(new URL("../public/"+filename,import.meta.url),pdf);
    console.log(filename, pdf.length);
  }
} finally { await browser.close(); }
