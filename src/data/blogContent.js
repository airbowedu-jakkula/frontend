import originals from "./blog.json";

export const basePosts = originals;
export const categories = [...new Set(originals.map(post => post.category))];

export function publishedPosts(changes) {
  const posts = new Map(originals.map(post => [post.slug, post]));
  for (const item of changes) {
    if (item.hidden) posts.delete(item.slug);
    else posts.set(item.slug, { ...posts.get(item.slug), ...item });
  }
  return [...posts.values()].sort((a,b) => b.date.localeCompare(a.date));
}

export function toText(blocks) {
  return blocks.map(block => typeof block === "string" ? block :
    block.heading ? "## " + block.heading : ["## " + block[0], ...block.slice(1).map(x => "- " + x)].join("\n")
  ).join("\n\n");
}

export function toBlocks(text) {
  return text.trim().split(/\n\s*\n/).map(block => {
    if (!block.startsWith("## ")) return block.trim();
    const [heading, ...items] = block.slice(3).split("\n");
    return items.length ? [heading.trim(), ...items.map(x => x.replace(/^- /,"").trim())] : { heading:heading.trim() };
  });
}
