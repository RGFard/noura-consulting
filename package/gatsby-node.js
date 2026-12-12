const path = require("path");

/**
 * -----------------------------------------
 * 1️⃣ Webpack config (UNCHANGED)
 * -----------------------------------------
 */
exports.onCreateWebpackConfig = ({ actions, getConfig }) => {
  const config = getConfig();

  (config.module.rules || []).forEach((rule) => {
    const candidates = rule.oneOf || [rule];

    candidates.forEach((subRule) => {
      if (!subRule.use) return;

      const uses = Array.isArray(subRule.use) ? subRule.use : [subRule.use];

      uses.forEach((loaderEntry) => {
        if (
          loaderEntry &&
          loaderEntry.loader &&
          loaderEntry.loader.includes("sass-loader")
        ) {
          loaderEntry.options = loaderEntry.options || {};
          loaderEntry.options.sassOptions = {
            ...(loaderEntry.options.sassOptions || {}),
            silenceDeprecations: ["import", "legacy-js-api"],
          };
        }
      });
    });
  });

  config.infrastructureLogging = {
    ...(config.infrastructureLogging || {}),
    level: "error",
  };

  actions.replaceWebpackConfig(config);
};

/**
 * -----------------------------------------
 * 2️⃣ Create pages (USING SLUG)
 * -----------------------------------------
 */
// gatsby-node.js (additions only)
exports.createPages = async ({ graphql, actions }) => {
  const { createPage } = actions;

  const result = await graphql(`
    {
      allContentfulService {
        nodes {
          slug
        }
      }
      allContentfulBlog {
        nodes {
          slug
          friendlyTitle
          seriesPart
          series {
            ... on ContentfulBlogSeries {
              slug
              title
              plannedParts
            }
          }
        }
      }
      allContentfulBlogSeries {
        nodes {
          slug
        }
      }
    }
  `);

  if (result.errors) {
    throw result.errors;
  }

  const serviceTemplate = path.resolve(
    "./src/pages/services/ServiceTemplate.js"
  );

  const blogTemplate = path.resolve(
    "./src/pages/blog/BlogTemplate.js"
  );

  result.data.allContentfulService.nodes.forEach((service) => {
    createPage({
      path: `/services/${service.slug}`,
      component: serviceTemplate,
      context: {
        slug: service.slug,
      },
    });
  });

  const blogs = result.data.allContentfulBlog.nodes;

  // Parts of each series, in order, for "Part X of Y" and Previous / Next links.
  const partsBySeries = {};
  blogs.forEach((b) => {
    if (b.series && b.series.slug) {
      (partsBySeries[b.series.slug] = partsBySeries[b.series.slug] || []).push(b);
    }
  });
  Object.values(partsBySeries).forEach((list) =>
    list.sort((a, b) => (a.seriesPart || 0) - (b.seriesPart || 0))
  );
  const link = (b) =>
    b ? { title: b.friendlyTitle, url: `/blog/${b.slug}`, part: b.seriesPart || null } : null;

  blogs.forEach((blog) => {
    let seriesNav = null;
    if (blog.series && blog.series.slug) {
      const list = partsBySeries[blog.series.slug];
      const i = list.findIndex((b) => b.slug === blog.slug);
      seriesNav = {
        title: blog.series.title,
        url: `/blog/series/${blog.series.slug}`,
        part: blog.seriesPart || i + 1,
        total: Math.max(blog.series.plannedParts || 0, list.length),
        prev: link(list[i - 1]),
        next: link(list[i + 1]),
      };
    }
    createPage({
      path: `/blog/${blog.slug}`,
      component: blogTemplate,
      context: {
        slug: blog.slug,
        seriesNav,
      },
    });
  });

  const seriesTemplate = path.resolve("./src/templates/SeriesTemplate.js");
  result.data.allContentfulBlogSeries.nodes.forEach((series) => {
    createPage({
      path: `/blog/series/${series.slug}`,
      component: seriesTemplate,
      context: {
        slug: series.slug,
      },
    });
  });
};

/**
 * -----------------------------------------
 * 3️⃣ Blog series fields
 * -----------------------------------------
 * gatsby-source-contentful only infers fields from content that exists, so the
 * series fields are declared here. The build then works before the first series
 * or series article is published.
 */
exports.createSchemaCustomization = ({ actions }) => {
  actions.createTypes(`
    type contentfulBlogSeriesDescriptionTextNode implements Node {
      description: String
    }

    type ContentfulBlogSeries implements ContentfulReference & ContentfulEntry & Node {
      title: String
      slug: String
      schedule: String
      plannedParts: Int
      order: Int
      description: contentfulBlogSeriesDescriptionTextNode @link(by: "id", from: "description___NODE")
      coverImage: ContentfulAsset @link(by: "id", from: "coverImage___NODE")
    }

    type ContentfulBlog implements ContentfulReference & ContentfulEntry & Node {
      seriesPart: Int
      category: String
      linkedinUrl: String
      publishDate: Date @dateformat
      createdAt: Date @dateformat
      series: ContentfulBlogSeries @link(by: "id", from: "series___NODE")
    }
  `);
};

/**
 * -----------------------------------------
 * 4️⃣ Sitemap and forwarding for old addresses
 * -----------------------------------------
 * After every build:
 *  - public/sitemap.xml lists every real page, with the date it last changed, so new
 *    articles and services are added on their own. (gatsby-browser.js also reads it.)
 *  - each old address in src/utils/seoConfig.js gets a small page that sends visitors
 *    and search engines straight to its new place.
 */
const fs = require("fs");
const { SITE_URL, NOINDEX_PATHS, OLD_ADDRESSES } = require("./src/utils/seoConfig");

const withSlash = (p) => (p.endsWith("/") ? p : `${p}/`);
const escapeXml = (s) =>
  String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

exports.onPostBuild = async ({ graphql, reporter }) => {
  const publicDir = path.join(__dirname, "public");

  const { data, errors } = await graphql(`
    {
      allSitePage {
        nodes {
          path
        }
      }
      allContentfulService {
        nodes {
          slug
          updatedAt
        }
      }
      allContentfulBlog {
        nodes {
          slug
          updatedAt
        }
      }
      allContentfulBlogSeries {
        nodes {
          slug
          updatedAt
        }
      }
    }
  `);
  if (errors) throw errors;

  const updated = {};
  data.allContentfulService.nodes.forEach((n) => (updated[`/services/${n.slug}/`] = n.updatedAt));
  data.allContentfulBlog.nodes.forEach((n) => (updated[`/blog/${n.slug}/`] = n.updatedAt));
  data.allContentfulBlogSeries.nodes.forEach((n) => (updated[`/blog/series/${n.slug}/`] = n.updatedAt));
  const newest = (...dates) => dates.filter(Boolean).sort().pop();
  const newestUnder = (prefix) =>
    newest(...Object.entries(updated).filter(([p]) => p.startsWith(prefix)).map(([, d]) => d));

  // Listing pages change when anything listed on them changes.
  updated["/blog/"] = newestUnder("/blog/");
  updated["/services/"] = newestUnder("/services/");
  updated["/"] = newest(updated["/blog/"], updated["/services/"]);

  const priority = (p) => {
    if (p === "/") return "1.0";
    if (p === "/services/" || p.startsWith("/services/")) return "0.9";
    if (["/pricing/", "/contact/", "/about/", "/blog/"].includes(p)) return "0.7";
    return "0.6";
  };

  const paths = [...new Set(data.allSitePage.nodes.map((n) => withSlash(n.path)))]
    .filter((p) => !NOINDEX_PATHS.includes(p) && !p.startsWith("/404") && !p.startsWith("/dev-404"))
    .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));

  const urls = paths
    .map((p) => {
      const lastmod = updated[p] ? `\n    <lastmod>${updated[p].slice(0, 10)}</lastmod>` : "";
      return `  <url>\n    <loc>${escapeXml(SITE_URL + p)}</loc>${lastmod}\n    <priority>${priority(p)}</priority>\n  </url>`;
    })
    .join("\n");

  fs.writeFileSync(
    path.join(publicDir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
  reporter.info(`sitemap.xml: ${paths.length} pages`);

  // Old addresses -> new place. A page that exists again is left alone.
  let forwarded = 0;
  Object.entries(OLD_ADDRESSES).forEach(([from, to]) => {
    const dir = path.join(publicDir, from);
    const file = path.join(dir, "index.html");
    if (fs.existsSync(file)) return;
    const target = SITE_URL + withSlash(to);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      file,
      `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>This page has moved | DataNexus core</title>
<link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>window.location.replace(${JSON.stringify(withSlash(to))});</script>
</head>
<body>
<p>This page has moved to <a href="${target}">${target}</a>.</p>
</body>
</html>
`
    );
    forwarded += 1;
  });
  reporter.info(`old addresses forwarded: ${forwarded}`);
};
