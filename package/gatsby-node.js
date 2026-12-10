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
