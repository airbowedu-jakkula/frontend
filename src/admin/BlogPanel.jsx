import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { basePosts, categories, toText, toBlocks } from "../data/blogContent";
import { ArticleText } from "../pages/BlogPage";
import "./BlogPanel.css";

function library(rows) {
  const articles = new Map(basePosts.map(post => [post.slug, {post, revision:0, published:true}]));
  for (const row of rows) {
    const original = articles.get(row._id);
    articles.set(row._id, {
      post:row.draft || row.live, revision:row.revision,
      published:!row.hidden && Boolean(row.live || original), draft:Boolean(row.draft)
    });
  }
  return [...articles.values()];
}

export default function BlogPanel() {
  const [rows, setRows] = useState(null);
  const [query, search] = useState("");
  const [edit, setEdit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState("");
  const [preview, showPreview] = useState(false);

  useEffect(() => {
    apiFetch("/api/blog/manage", {auth:true}).then(setRows).catch(e => notify(e.message));
  }, []);
  if (!rows) return <p role="status">{message || "Loading blog dashboard..."}</p>;
  const articles = library(rows);
  function start(entry) {
    const post = entry?.post || {slug:"",title:"",image:basePosts[0].image,category:categories[0],
      date:new Date(Date.now()+330*60000).toISOString().slice(0,10),paragraphs:[]};
    setEdit({...entry, post, text:toText(post.paragraphs), fresh:!entry});
    notify("");
    showPreview(false);
  }
  function change(key,value) {
    setEdit({...edit, dirty:true,post:{...edit.post,[key]:value}});
    notify("");
  }
  async function save(action) {
    const post = {...edit.post, paragraphs:toBlocks(edit.text)};
    if (edit.fresh && articles.some(item => item.post.slug === post.slug)) return notify("That address is already in use.");
    if (!post.paragraphs[0] || typeof post.paragraphs[0] !== "string") return notify("Start with an introductory paragraph.");
    if (action === "unpublish" && !window.confirm("Remove this article from public pages and keep it as a draft?")) return;
    setBusy(true);
    try {
      const row = await apiFetch("/api/blog/manage/"+encodeURIComponent(post.slug), {
        auth:true, method:"PUT", body:JSON.stringify({action, revision:edit.revision || 0, post})
      });
      setRows([row,...rows.filter(r => r._id !== row._id)]);
      setEdit(null);
      notify(({draft:"Draft saved",publish:"Published",unpublish:"Moved to drafts"})[action]+" - "+post.title);
    } catch (err) { notify(err.message); }
    finally { setBusy(false); }
  }
  const matches = articles.filter(({post}) => (post.title+" "+post.category+" "+post.slug).toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="blog-admin">
    <header><h2>{edit ? edit.fresh ? "New article" : "Edit article" : "Blog dashboard"}</h2>
      {edit ? <button disabled={busy} className="ghost" onClick={()=>{
        if (!edit.dirty || window.confirm("Discard unsaved changes?")) { setEdit(null); notify(""); }
      }}>All articles</button> : <button onClick={()=>start()}>+ New article</button>}
    </header>
    {message && <p role="status">{message}</p>}
    {!edit ? <>
      <p>{articles.filter(a=>a.published).length} published &middot; {articles.filter(a=>a.draft).length} drafts</p>
      <input type="search" aria-label="Find articles" placeholder="Search articles or visa groups" value={query} onChange={e=>search(e.target.value)} />
      {!matches.length && <p>No matching articles.</p>}
      {matches.map(({post,published,draft},i)=><article key={post.slug}>
        <img src={"/"+post.image+".jpg"} alt="" loading="lazy"/>
        <div><small>{post.category} &middot; {post.date} &middot; {published ? draft ? "Published with draft changes" : "Published" : "Draft"}</small>
          <strong>{post.title}</strong></div>
        <button className="ghost" onClick={()=>start(matches[i])}>Edit</button>
      </article>)}
    </> : <form onSubmit={e=>{e.preventDefault(); save(e.nativeEvent.submitter?.value || "draft");}}>
      <fieldset disabled={busy}>
        <label>Article title<input required maxLength={200} value={edit.post.title} onChange={e=>change("title",e.target.value)}/></label>
        <label>Article address (/blog/)<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="e.g. student-interview-tips" maxLength={100} readOnly={!edit.fresh} value={edit.post.slug} onChange={e=>change("slug",e.target.value)}/></label>
        <div className="blog-fields">
          <label>Category<select value={edit.post.category} onChange={e=>change("category",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
          <label>Display date<input type="date" required value={edit.post.date} onChange={e=>change("date",e.target.value)}/></label>
        </div>
        <label>Banner image<select value={edit.post.image} onChange={e=>change("image",e.target.value)}>
          {basePosts.map(p=><option key={p.image} value={p.image}>{p.category} - {p.slug.replaceAll("-"," ")}</option>)}
        </select></label>
        <img className="editor-banner" src={"/"+edit.post.image+".jpg"} alt="Selected article banner"/>
        <label>Article text
          <small>Start with a paragraph. Separate blocks with a blank line. Use ## before a heading and put list items directly below it, one per line starting with - .</small>
          <textarea required rows={14} value={edit.text} onChange={e=>{setEdit({...edit,text:e.target.value,dirty:true});notify("");}}/>
        </label>
        <footer>
          <button value="draft" className="ghost">Save draft</button>
          <button type="button" className="ghost" onClick={()=>showPreview(!preview)}>{preview?"Hide preview":"Preview"}</button>
          <button value="publish">Publish now</button>
          {edit.published && <button value="unpublish" className="ghost">Unpublish</button>}
        </footer>
        {message && <p role="alert">{message}</p>}
        {preview && <div className="post-reader"><h2>{edit.post.title}</h2><ArticleText post={{paragraphs:toBlocks(edit.text)}}/></div>}
      </fieldset>
    </form>}
  </section>;
}
