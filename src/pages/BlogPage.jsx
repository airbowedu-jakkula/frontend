import { Contents, FAQ, Progress } from "./ReaderTools";
﻿import { useEffect, useRef, useState } from "react";
import PageShell from "../components/PageShell";
import ResourceNav from "../components/ResourceNav";
import { basePosts, publishedPosts, categories as visaGroups } from "../data/blogContent";
import { apiFetch } from "../api";
import "./Blog.css";

const highlights = ["student-i20-review", "h1b-petition-receipt", "business-and-family-visit"];
const categories = ["All articles", ...visaGroups];

// Bundled articles show immediately; the API then supplies any edits.
function usePosts(slug) {
  const [posts, setPosts] = useState(() => !slug || staticSlugs.has(slug) ? publishedPosts([]) : null);
  useEffect(() => {
    let disposed = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    apiFetch("/api/blog/articles", {signal:controller.signal})
      .then(rows => setPosts(publishedPosts(rows)))
      .catch(error => { if (!disposed) setPosts(current => current || (error.status === 404 ? basePosts : false)); })
      .finally(() => clearTimeout(timeout));
    return () => { disposed = true; clearTimeout(timeout); controller.abort(); };
  }, []);
  return posts;
}
// Only bundled articles have prebuilt HTML on static hosting.
const staticSlugs = new Set(basePosts.map(post => post.slug));
const articlePath = post => (staticSlugs.has(post.slug) ? "/blog/" : "/#/blog/") + post.slug + "/";
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

function articleText(post) {
  return post.paragraphs.flatMap(block => block.heading || block).join(" ");
}

export function ArticleText({ post }) {
  let number = 1;
  return post.paragraphs.map((block, index) => {
    if (typeof block === "string") return <p key={index}>{block}</p>;
    if (block.heading) return <h2 id={"part-"+index} key={index}>{block.heading}</h2>;
    const [heading, ...items] = block;
    const start = number;
    number += items.length;
    return <section key={index}>
      <h2 id={"part-"+index}>{heading}</h2>
      <ol start={start}>{items.map(item => <li key={item}>{item}</li>)}</ol>
    </section>;
  });
}

function Meta({ post }) {
  const minutes = Math.ceil(articleText(post).split(/\s+/).length / 200);
  return <div className="post-meta" data-visa={post.category}><b>{post.category}</b>
    <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
    <span>{minutes} min read</span>
  </div>;
}

function Card({ post, featured, duplicate }) {
  return <a aria-hidden={duplicate} tabIndex={duplicate ? -1 : undefined}
    className={"post-card" + (featured ? " post-lead" : "")} href={articlePath(post)}>
    <img src={"/" + post.image + ".jpg"} alt="" loading="lazy" />
    <div>
      <Meta post={post} />
      <h3>{post.title}</h3>
      <p className={featured ? "" : "post-excerpt"}>{post.paragraphs[0]}</p>
      <strong>Read article &rarr;</strong>
    </div>
  </a>;
}

function Filters({ category, select }) {
  return <div className="post-filters" role="group" aria-label="Filter articles">
    {categories.map(c => <button key={c} aria-pressed={c === category} onClick={() => select(c)}>{c}</button>)}
  </div>;
}

export function FeaturedBlogs() {
  const posts = usePosts();
  return posts?.length ? <FeaturedRail posts={posts} /> : null;
}

function FeaturedRail({posts}) {
  const featuredPosts = [...highlights.map(slug => posts.find(p => p.slug === slug)).filter(Boolean),
    ...posts.filter(p => !highlights.includes(p.slug))];
  const [category, select] = useState(categories[0]);
  const rail = useRef(null);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [loop, setLoop] = useState(false);
  const visible = featuredPosts.filter(p => category === categories[0] || p.category === category);
  const count = visible.length;
  useEffect(() => {
    const el = rail.current;
    const observer = new ResizeObserver(() => {
      const last = el.children[count - 1];
      setLoop(count > 1 && last.offsetLeft + last.offsetWidth > el.clientWidth + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [category, count]);

  useEffect(() => {
    if (!loop || paused || count < 2) return;
    const el = rail.current;
    const hover = matchMedia("(hover: hover)");
    let frame, previous, fraction = 0;
    function advance(now) {
      const elapsed = Math.min(64, now - (previous ?? now));
      previous = now;
      if (!(hover.matches && el.matches(":hover")) && !el.matches(":focus-within") && el.getBoundingClientRect().bottom > 0 &&
          el.getBoundingClientRect().top < innerHeight) {
        fraction += elapsed * 0.035;
        if (fraction >= 1) {
          const width = el.children[count].offsetLeft;
          el.scrollLeft = (el.scrollLeft + Math.floor(fraction)) % width;
          fraction %= 1;
        }
      }
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [category, count, loop, paused]);

  function move(direction) {
    const el = rail.current;
    const step = el.children[1].offsetLeft;
    const index = Math.round(el.scrollLeft / step);
    el.scrollLeft = el.children[(index + direction + count) % count].offsetLeft;
  }
  return <section className="post-home" aria-label="Featured articles">
    <div className="guide-label">Featured guides</div><div className="post-heading"><h2>Plan your next <span>visa appointment</span></h2><a href="/blog/">Browse all {posts.length} articles &rarr;</a></div>
    <div className="post-heading">
      <Filters category={category} select={select} />
      {loop && count > 1 && <div className="post-controls">
        <button onClick={() => setPaused(value => !value)}>{paused ? "Play" : "Pause"}</button>
        <button aria-label="Previous article" onClick={() => move(-1)}>&larr;</button>
        <button aria-label="Next article" onClick={() => move(1)}>&rarr;</button>
      </div>}
    </div>
    <div className="post-rail" key={category} data-paused={paused} ref={rail} onTouchStart={() => setPaused(true)}>
      {visible.map(post => <Card key={post.slug} post={post} />)}
      {loop && count > 1 && visible.map(post => <Card key={"copy-" + post.slug} post={post} duplicate />)}
    </div>
    <a className="experience-link" href="/experiences/">What was the interview like? <strong>Explore applicant experiences &rarr;</strong></a>
  </section>;
}

function Library({posts}) {
  const [query, search] = useState("");
  const [category, select] = useState(categories[0]);
  const [order, sort] = useState("Newest first");
  const matches = posts.filter(p => (category === categories[0] || p.category === category) &&
    [p.title, p.category, articleText(p)].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b) => order === "Title A-Z" ? a.title.localeCompare(b.title) :
      order === "Oldest first" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  const featured = matches.length > 0 && !query.trim() && category === categories[0] && order === "Newest first";
  return <div className="post-library">
    <div className="post-search">
      <input type="search" aria-label="Search articles" placeholder="Search articles or topics" value={query} onChange={e => search(e.target.value)} />
      <select aria-label="Sort articles" value={order} onChange={e => sort(e.target.value)}>
        <option>Newest first</option><option>Oldest first</option><option>Title A-Z</option>
      </select>
    </div>
    <Filters category={category} select={select} />
    {featured && <><h2>Featured article</h2><Card post={matches[0]} featured /></>}
    <h2 aria-live="polite">{featured ? "More articles" : matches.length + (matches.length === 1 ? " article" : " articles")}</h2>
    {!matches.length && <p>Try another search or choose All articles.</p>}
    <div className="post-grid">{matches.slice(featured ? 1 : 0).map(post => <Card key={post.slug} post={post} />)}</div>
  </div>;
}

function Reader({ post, posts }) {
  const [copy, setCopy] = useState("Copy link");
  useEffect(() => {
    const previous = document.title;
    document.title = post.title + " | USA Visa Slots Updates";
    const timer = setTimeout(() => apiFetch("/api/blog/views/" + post.slug, { method:"POST" }).catch(() => {}), 1000);
    return () => { clearTimeout(timer); document.title = previous; };
  }, [post]);
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopy("Link copied");
    } catch { setCopy("Copy the address from your browser"); }
  }
  return <article className="post-reader">
    <Progress />
    <div className="post-heading"><a href="/blog/">&larr; All articles</a><button onClick={share}>{copy}</button></div>
    <Meta post={post} />
    <img src={"/" + post.image + ".jpg"} alt="" />
    <div className="post-body">
    <div id="overview"><ArticleText post={post} /><FAQ category={post.category} /></div>
    <aside>
    <Contents post={post} /><h2>Check your next steps</h2>
    {post.source && <a href={post.source} target="_blank" rel="noopener noreferrer">State Department guidance &#8599;</a>}
    {post.references?.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label} &#8599;</a>)}
    <a href="/#/updates/analytics">Compare slot reports &rarr;</a>
    <a href="https://www.usvisascheduling.com/" target="_blank" rel="noopener noreferrer">Official appointment portal &#8599;</a>

    </aside>
    </div>
    <h2 id="related">Related articles</h2>
    <div className="related-posts">{posts.filter(p=>p.category===post.category && p.slug!==post.slug).slice(0,2).map(p=><Card key={p.slug} post={p} />)}</div>
  </article>;
}

export default function BlogPage({ slug }) {
  const posts = usePosts(slug);
  if (posts === false) return <PageShell label="Resources" title="Blogs" summary="Articles are temporarily unavailable."><div className="container"><button onClick={() => location.reload()}>Retry loading articles</button></div></PageShell>;
  const post = posts?.find(p => p.slug === slug);
  return <PageShell label="Resources / Blogs" title={post?.title || (!posts ? "Loading articles..." : slug ? "Article unavailable" : "Visa blogs")}
    summary={post ? "By USA Visa Slots Updates" : "Practical guides for planning your U.S. visa appointment."}>
    <section className="section guide-page-section">
      <div className="container">
        <div className="guide-split-layout">
          <div className="resource-rail"><ResourceNav blogs /></div>
          {!posts ? <p role="status">Loading articles...</p> : post ? <Reader key={slug} posts={posts} post={post} /> : slug ? <a href="/blog/">Browse all articles</a> : <Library posts={posts} />}
        </div>
      </div>
    </section>
  </PageShell>;
}
