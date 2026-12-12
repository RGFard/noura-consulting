import * as React from "react";
import { graphql } from "gatsby";

import "../sass/style.scss";
import SeoHead from "../components/general/Head";
import BlogIndex from "../components/site/blog/BlogIndex";
import Video from "../components/general/Video";
import PageIntro from "../components/site/pageIntro/PageIntro";

export default function BlogPage({ data }) {

  const {
    file
  } = data.allContentfulAsset.nodes[0];

  return (
    <>

      <div className="template2">
        <Video src={file.url} title="Blog" dark />
      </div>

      <PageIntro intro={data.contentfulPageIntro} />

      <BlogIndex />
    </>
  );
}

export const query = graphql`
query BlogPageData {
    contentfulPageIntro(page: { eq: "blog" }) {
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
    allContentfulAsset(
      filter: {
        title: { eq: "blog-top-banner" }
        file: {
          contentType: { regex: "/^video\\//" }
        }
      }
    ) {
      nodes {
        file {
          url
        }
      }
    }      
  }
`;

export const Head = ({ location }) => (
  <SeoHead
    path={location.pathname}
    breadcrumbs={[{ name: "Blog", path: "/blog/" }]}
    pageTitle="AI Governance and Risk Blog"
    description="Articles from DataNexus core on AI governance, AI risk and keeping AI under control at work, including the Why Big Tech Buys AI series on AI acquisitions."
  />
);;
