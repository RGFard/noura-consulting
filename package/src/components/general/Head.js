import React from "react";
import { useStaticQuery, graphql } from "gatsby";

const query = graphql`
{
  siteMetadata: allContentfulSite {
    nodes {
      data {
        title
        description
        author
      }
    }
  }
}
`;

// Used through Gatsby's Head API (`export const Head` in each page), so the
// title and description end up in the page's <head> where search engines and
// link previews read them.
const Head = ({ pageTitle, description }) => {
  const site = useStaticQuery(query).siteMetadata.nodes[0].data;
  const title = `${pageTitle} | ${site.title}`;
  const desc = description || site.description;
  return (
    <>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={desc} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" />
      <link
        href="https://fonts.googleapis.com/css?family=Josefin+Sans:300,400,400i|Nunito:300,300i"
        rel="stylesheet"
      />
    </>
  );
};

export default Head;
