// src/pages/blog/BlogTemplate.js
import React from "react";
import { graphql } from "gatsby";
import { GatsbyImage, getImage } from "gatsby-plugin-image";

import SeoHead from "../../components/general/Head";
import Video from "../../components/general/Video"
import setupRichText from "../../utils/setupRichText";
import Body from "../../components/site/blog/Body";
import PageIntro from "../../components/site/pageIntro/PageIntro";
import { Link } from "gatsby";
import { readMinutes, metaLine } from "../../utils/blogMeta";

const SeriesBar = ({ nav, meta }) => (
  <div className="articleBar">
    {nav && (
      <Link to={nav.url} className="blogChip">
        Part {nav.part}{nav.total ? ` of ${nav.total}` : ""} · {nav.title}
      </Link>
    )}
    {meta && <span className="articleBar__meta">{meta}</span>}
  </div>
);

const SeriesNav = ({ nav }) => (
  <nav className="articleNav" aria-label="Series">
    {nav.prev ? (
      <Link to={nav.prev.url} className="articleNav__link">
        <span className="articleNav__label">← Previous · Part {nav.prev.part}</span>
        <span className="articleNav__title">{nav.prev.title}</span>
      </Link>
    ) : (
      <Link to={nav.url} className="articleNav__link">
        <span className="articleNav__label">← Series overview</span>
        <span className="articleNav__title">{nav.title}</span>
      </Link>
    )}
    {nav.next ? (
      <Link to={nav.next.url} className="articleNav__link articleNav__link--next">
        <span className="articleNav__label">Next · Part {nav.next.part} →</span>
        <span className="articleNav__title">{nav.next.title}</span>
      </Link>
    ) : nav.part < nav.total ? (
      <div className="articleNav__link articleNav__link--next articleNav__link--soon">
        <span className="articleNav__label">Next · Part {nav.part + 1}</span>
        <span className="articleNav__title">Coming soon</span>
      </div>
    ) : (
      <Link to={nav.url} className="articleNav__link articleNav__link--next">
        <span className="articleNav__label">Series overview →</span>
        <span className="articleNav__title">{nav.title}</span>
      </Link>
    )}
  </nav>
);

const BlogTemplate = ({ data, pageContext }) => {
  const blog = data?.contentfulBlog;
  if (!blog) return null;

  const { friendlyTitle, image, mainDescription, video, linkedinUrl } = blog;
  const seriesNav = pageContext?.seriesNav || null;
  const meta = metaLine({ ...blog, readMinutes: readMinutes(mainDescription?.raw) });

  const imageBlocks = data.allContentfulImageBlock?.nodes || [];
  const assets = data.allContentfulAsset?.nodes || [];

  const imageBlockMap = {};
  imageBlocks.forEach((b) => {
    imageBlockMap[b.contentful_id] = b;
  });

  const assetMap = {};
  assets.forEach((a) => {
    assetMap[a.contentful_id] = a;
  });

  const headerImage = getImage(image?.gatsbyImageData);
  const pageIntro = data?.contentfulPageIntro;
  const videoUrl = video?.file?.url;

  const body = setupRichText({
    raw: mainDescription.raw,
    assetMap,
    imageBlockMap,
  });

  return (
    <>

      <main className="template2">
        {videoUrl ? (
          <div className="template2">
            <Video src={videoUrl} dark />
          </div>
        ) : (
          <section className="template2__section--header">
            <div className="template2__section--header-text">
              {/* {friendlyTitle} */}
            </div>

            {headerImage && (
              <GatsbyImage
                image={headerImage}
                className="template2__section--header-image"
                alt={image?.description || friendlyTitle}
              />
            )}
          </section>
        )}

        {pageIntro && <PageIntro intro={pageIntro} />}

        <SeriesBar nav={seriesNav} meta={meta} />

        <Body text={body} />

        {linkedinUrl && (
          <p className="articleLinkedin">
            This article expands a post first shared on{" "}
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>.
          </p>
        )}

        {seriesNav && <SeriesNav nav={seriesNav} />}
      </main>
    </>
  );
};

export const query = graphql`
  query getSingleBlog($slug: String) {
    contentfulBlog(slug: { eq: $slug }) {
      title
      friendlyTitle
      shortDescription
      slug
      linkedinUrl
      publishDate
      createdAt
      image {
        gatsbyImageData(
          layout: CONSTRAINED
          placeholder: DOMINANT_COLOR
        )
        description
      }
      video {
        file {
          url
        }
      }        
      mainDescription {
        raw
      }
    }

    contentfulPageIntro(slug: { eq: $slug }) {
      friendlyTitle
      description {
        raw
      }
      image {
        file {
          url
        }
      }
      video {
        file {
          url
        }
      }
    }

    allContentfulImageBlock {
      nodes {
        contentful_id
        alignment
        caption
        sideText {
          raw
        }
        image {
          description
          gatsbyImageData(
            layout: CONSTRAINED
            placeholder: BLURRED
          )
        }
      }
    }

    allContentfulAsset {
      nodes {
        contentful_id
        title
        description
        gatsbyImageData(
          layout: CONSTRAINED
          placeholder: BLURRED
        )
      }
    }
  }
`;

export default BlogTemplate;

export const Head = ({ data }) => (
  <SeoHead
    pageTitle={data?.contentfulBlog?.friendlyTitle}
    description={data?.contentfulBlog?.shortDescription}
  />
);
