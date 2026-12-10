import React from "react";
import { graphql } from "gatsby";
import { GatsbyImage, getImage } from "gatsby-plugin-image";

import SeoHead from "../../components/general/Head";
import Video from "../../components/general/Video";
import setupRichText from "../../utils/setupRichText";
import PageIntro from "../../components/site/pageIntro/PageIntro";

const ServiceTemplate = ({ data }) => {
  const service = data?.contentfulService;
  if (!service) return null;

  const {
    friendlyTitle,
    mainImage,
    description,
    video,
  } = service;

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

  const headerImage = getImage(mainImage?.gatsbyImageData);
  const videoUrl = video?.file?.url;
  // Dark header videos are dimmed so the page reads well. Light-mode videos
  // are marked with "light" in the asset's title or description and are not dimmed.
  const isLightVideo = /\blight\b/i.test(
    `${video?.title || ""} ${video?.description || ""}`
  );

  const bodyDescription = setupRichText({
    raw: description.raw,
    assetMap,
    imageBlockMap,
  });

  return (
    <>

      <main className="template2">
        {videoUrl ? (
          <div className="template2">
            <Video src={videoUrl} dark={!isLightVideo} />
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
                alt={mainImage?.description || friendlyTitle}
              />
            )}
          </section>
        )}

        {data.contentfulPageIntro && (
          <PageIntro intro={data.contentfulPageIntro} />
        )}

        <section className="template2__section--body">
          <div className="template2__section--body-text">
            {bodyDescription}
          </div>
        </section>
      </main>
    </>
  );
};

export const query = graphql`
  query getSingleService($slug: String) {
    contentfulService(slug: { eq: $slug }) {
      title
      friendlyTitle
      shortDescription
      slug
      mainImage {
        gatsbyImageData(
          layout: CONSTRAINED
          placeholder: DOMINANT_COLOR
        )
        description
      }
      video {
        title
        description
        file {
          url
        }
      }
      description {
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

export default ServiceTemplate;

export const Head = ({ data }) => (
  <SeoHead
    pageTitle={data?.contentfulService?.friendlyTitle}
    description={data?.contentfulService?.shortDescription}
  />
);
