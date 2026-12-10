// Small helpers shared by the blog page, article cards, series pages and articles.

// Words in a Contentful rich-text JSON string, turned into minutes at ~220 words a minute.
export const readMinutes = (raw) => {
  if (!raw) return null;
  let words = 0;
  const walk = (node) => {
    if (!node) return;
    if (node.nodeType === "text" && node.value) {
      words += node.value.replace(/\\n/g, " ").split(/\s+/).filter(Boolean).length;
    }
    (node.content || []).forEach(walk);
  };
  try {
    walk(typeof raw === "string" ? JSON.parse(raw) : raw);
  } catch (e) {
    return null;
  }
  return Math.max(1, Math.round(words / 220));
};

// The date an article counts as published: its publishDate, or when it was created.
export const articleDate = (blog) => blog?.publishDate || blog?.createdAt || null;

export const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
};

export const metaLine = (blog) =>
  [formatDate(articleDate(blog)), blog?.readMinutes ? `${blog.readMinutes} min read` : null]
    .filter(Boolean)
    .join(" · ");

// Label shown on a card: "Series title · Part 2", else the article's topic.
export const chipLabel = (blog) => {
  const s = blog?.series;
  if (s?.title) return blog.seriesPart ? `${s.title} · Part ${blog.seriesPart}` : s.title;
  return blog?.category || null;
};

// Newest first.
export const byNewest = (a, b) => (articleDate(b) || "").localeCompare(articleDate(a) || "");

export const blogUrl = (blog) => blog?.url || (blog?.slug ? `/blog/${blog.slug}` : "/blog");
export const seriesUrl = (series) => `/blog/series/${series.slug}`;
