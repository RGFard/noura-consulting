// One page per blog series: /blog/series/<slug>
import React from "react";
import { graphql, Link } from "gatsby";
import { GatsbyImage, getImage } from "gatsby-plugin-image";

import SeoHead from "../components/general/Head";
import Button from "../components/general/Button";
import { readMinutes, metaLine, blogUrl } from "../utils/blogMeta";
import { absoluteUrl, metaDescription } from "../utils/seo";

const SeriesTemplate = ({ data }) => {
  const series = data?.contentfulBlogSeries;
  if (!series) return null;

  const parts = (data?.allContentfulBlog?.nodes ?? [])
    .filter((b) => b.series?.slug === series.slug)
    .map((b) => ({ ...b, readMinutes: readMinutes(b.mainDescription?.raw) }))
    .sort((a, b) => (a.seriesPart || 0) - (b.seriesPart || 0));

  const total = Math.max(series.plannedParts || 0, parts.length);
  const nextNumber = parts.length + 1;
  const cover = getImage(series.coverImage);

  return (
    <main className="seriesPage">
      <nav className="seriesPage__crumbs" aria-label="Breadcrumb">
        <Link to="/blog">Blog</Link> › <span>Series</span> › <span>{series.title}</span>
      </nav>

      <header className="seriesPage__header">
        <div className="seriesPage__cover">
          {cover && (
            <GatsbyImage image={cover} className="seriesCard__image" alt={series.coverImage?.description || series.title} />
          )}
        </div>
        <div className="seriesPage__intro">
          <span className="blogChip">
            Series{total ? ` · ${total} article${total === 1 ? "" : "s"}` : ""}
          </span>
          <h1 className="seriesPage__title">{series.title}</h1>
          {series.description?.description && (
            <p className="seriesPage__text">{series.description.description}</p>
          )}
        </div>
      </header>

      <ol className="seriesParts">
        {parts.map((b, i) => (
          <li className="seriesParts__item" key={b.slug}>
            <span className="seriesParts__num">{b.seriesPart || i + 1}</span>
            <div className="seriesParts__body">
              <Link to={blogUrl(b)} className="seriesParts__title">{b.friendlyTitle}</Link>
              <div className="seriesParts__meta">{metaLine(b)}</div>
              {b.shortDescription && <p className="seriesParts__text">{b.shortDescription}</p>}
            </div>
            <Button specifiedClass="seriesParts__button" url={blogUrl(b)} caption="Read" />
          </li>
        ))}
        {nextNumber <= total && (
          <li className="seriesParts__item seriesParts__item--soon">
            <span className="seriesParts__num">{nextNumber}</span>
            <div className="seriesParts__body">
              <span className="seriesParts__title">{series.schedule ? `Coming soon · ${series.schedule}` : "Coming soon"}</span>
              <p className="seriesParts__text">New parts show up here as they are published.</p>
            </div>
          </li>
        )}
      </ol>
    </main>
  );
};

export const query = graphql`
  query getSeries($slug: String) {
    contentfulBlogSeries(slug: { eq: $slug }) {
      title
      slug
      schedule
      plannedParts
      description {
        description
      }
      coverImage {
        gatsbyImageData(layout: CONSTRAINED, placeholder: DOMINANT_COLOR)
        description
        file {
          url
        }
      }
    }
    allContentfulBlog {
      nodes {
        friendlyTitle
        slug
        url
        shortDescription
        seriesPart
        publishDate
        createdAt
        mainDescription {
          raw
        }
        series {
          ... on ContentfulBlogSeries {
            slug
          }
        }
      }
    }
  }
`;

export default SeriesTemplate;

export const Head = ({ data, location }) => {
  const series = data?.contentfulBlogSeries;
  const description = metaDescription(series?.description?.description);
  const parts = (data?.allContentfulBlog?.nodes ?? [])
    .filter((b) => b.series?.slug === series?.slug)
    .sort((a, b) => (a.seriesPart || 0) - (b.seriesPart || 0));
  return (
    <SeoHead
      path={location.pathname}
      pageTitle={series?.title ? `${series.title}: AI Acquisitions Series` : undefined}
      description={description}
      image={series?.coverImage?.file?.url}
      imageAlt={series?.coverImage?.description || series?.title}
      breadcrumbs={[
        { name: "Blog", path: "/blog/" },
        { name: series?.title, path: location.pathname },
      ]}
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "CreativeWorkSeries",
          name: series?.title,
          description,
          url: absoluteUrl(location.pathname),
          publisher: { "@id": "https://datanexuscore.com/#organization" },
          hasPart: parts.map((b) => ({
            "@type": "BlogPosting",
            headline: b.friendlyTitle,
            url: absoluteUrl(blogUrl(b)),
          })),
        },
      ]}
    />
  );
};
