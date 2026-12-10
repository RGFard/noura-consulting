import * as React from "react";
import { useLocation } from "@reach/router";
import { graphql } from "gatsby";

import "../sass/style.scss";
import SeoHead from "../components/general/Head";
import Blogs from "../components/site/blog/Blogs";
import Video from "../components/general/Video";
import PageIntro from "../components/site/pageIntro/PageIntro";

export default function BlogPage({ data }) {

  const { pathname } = useLocation();
  const footerButton = pathname.replace(/\//g, "") === "";

  const {
    file
  } = data.allContentfulAsset.nodes[0];

  return (
    <>

      <div className="template2">
        <Video src={file.url} title="Blog" dark />
      </div>

      <PageIntro intro={data.contentfulPageIntro} />

      <Blogs
        footerButton={footerButton}
      />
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

export const Head = () => <SeoHead pageTitle="Blog Page" description="Articles from DataNexus core on AI, data, and keeping AI under control at work." />;
