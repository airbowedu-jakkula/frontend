import { useEffect, useRef } from "react";
import lists from "../data/checklists.json";
import { UPDATE_CATEGORIES } from "../constants";

export function Progress() {
  const ref = useRef(null);
  useEffect(() => {
    const article = ref.current.closest("article");
    function update() {
      const rect = article.getBoundingClientRect();
      ref.current.value = rect.height <= innerHeight ? (rect.bottom <= innerHeight ? 1 : 0) :
        Math.max(0, Math.min(1,-rect.top / (rect.height-innerHeight)));
    }
    const observer = new ResizeObserver(update);
    observer.observe(article);
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    return () => { observer.disconnect(); window.removeEventListener("scroll", update); window.removeEventListener("resize",update); };
  },[]);
  return <progress className="reading-line" ref={ref} max="1" aria-label="Reading progress" />;
}

export function Contents({ post }) {
  const downloads = lists.filter(l => l.group === post.category);
  const heads = post.paragraphs.map((part,i)=>[part.heading || (Array.isArray(part) && part[0]),i]).filter(([title])=>title);
  return <>
    <h2>In this guide</h2>
    <a href="#overview">Overview</a>
    {heads.map(([title,i])=><a href={"#part-"+i} key={i}>{title}</a>)}
    <a href="#faq">Frequently asked questions</a>
    <a href="#related">Related articles</a>
    {downloads.map(list => <a key={list.category} className="download-list" href={"/checklist-"+list.category.replace(/[^a-z0-9]/gi,"")+".pdf"} download>Download {list.category} checklist &darr;</a>)}
    {!post.source && downloads.length > 0 && <a href={downloads[0].url} target="_blank" rel="noopener noreferrer">Official guidance &#8599;</a>}
  </>;
}

const questions = {
  "B1/B2":["Can my family use a single DS-160?", "Each applicant needs a separate application. Review each confirmation before scheduling."],
  "F1/F2":["What if my school changes my start date?", "Ask your international student adviser whether you need a revised I-20 and confirm the new arrival instructions."],
  "H1B/H4":["Which notice should I use if my employer changed?", "Ask the employer's immigration team to identify the petition relevant to your travel and review the consulate's instructions."],
  "Visa tips":["Does a reported date guarantee a booking?", "No. Check availability for your category, location and appointment type in your scheduling account."]
};
export function FAQ({ category }) {
  const [q,a] = questions[category];
  return <div id="faq"><h2>Frequently asked questions</h2>
    <details><summary>{q}</summary><p>{a}</p></details>
    <details><summary>Where can I confirm document requirements?</summary><p>Start with the official guidance linked here and the instructions in your appointment confirmation. The PDF is a planning aid.</p></details>
    <a className="download-list" href={UPDATE_CATEGORIES.includes(category) ? "/guide/?visa="+encodeURIComponent(category) : "/#help"}>Get {category==="Visa tips" ? "" : category} booking help &rarr;</a>
  </div>;
}
