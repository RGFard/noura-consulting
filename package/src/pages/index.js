import * as React from "react";
import { graphql } from "gatsby";
import { useLocation } from "@reach/router";

import "../sass/style.scss";
import SeoHead from "../components/general/Head";
import PageIntro from "../components/site/pageIntro/PageIntro";
import Blogs from "../components/site/blog/Blogs";
import Services from "../components/site/services/Services";
import Video from "../components/general/Video";

export default function HomePage({ data }) {
  const homeTopBannerVideo = data.servicesTopBannerVideo?.nodes[0]?.file?.url;

  const { pathname } = useLocation();
  const footerButton = pathname.replace(/\//g, "") === "";

  return (
    <>

      <div className="template2">
        <Video src={homeTopBannerVideo} dark />
      </div>

      <h1 className="container__hidden">
        DataNexus core: AI safety and control products that keep AI under control, before and after it goes live
      </h1>

      <PageIntro intro={data.contentfulPageIntro} headingLevel={2} />

      <Services
        maxOrder={10}
        footerButton={footerButton}
      />

      <Blogs
        footerButton={footerButton}
        limit={3}
      />
    </>
  );
}

export const query = graphql`
  query HomePageIntro {
    contentfulPageIntro(page: { eq: "home" }) {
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

    servicesTopBannerVideo: allContentfulAsset(
      filter: {
        title: { eq: "home-top-banner" }
        file: {
          contentType: { regex: "/^video\\//" }
        }
      }
      limit: 1
    ) {
      nodes {
        title
        file {
          url
          contentType
          fileName
          details {
            size
          }
        }
      }
    }
  }
`;

export const Head = ({ location }) => <SeoHead path={location.pathname} pageTitle="AI Safety and Control Products for Business" description="DataNexus core builds products that keep AI under control, before and after it goes live: safety for AI on industrial machines, spend control for AI coding tools, data guards for AI answers, and practice databases for AI agents." />;
