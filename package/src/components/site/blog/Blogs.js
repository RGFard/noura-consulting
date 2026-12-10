import React, { useContext } from "react";
import { useStaticQuery, graphql } from "gatsby";

import BlogGrid from "./BlogGrid";
import Button from "../../general/Button";
import { CaptionContext } from "../../../context/CaptionContext";
import { readMinutes, byNewest } from "../../../utils/blogMeta";

const query = graphql`
{
  allContentfulBlog(
    sort: { order: ASC }
  ) {
    nodes {
      order
      friendlyTitle
      slug
      url
      category
      seriesPart
      publishDate
      createdAt
      series {
        ... on ContentfulBlogSeries {
          title
          slug
        }
      }
      redirectCaption
      shortDescription
      mainDescription {
        raw
      }
      image {
        gatsbyImageData(
          layout: CONSTRAINED
          placeholder: DOMINANT_COLOR
        )
      }
    }
  }
}
`;

const Blogs = ({ footerButton = false, limit }) => {
  const data = useStaticQuery(query);
  const captions = useContext(CaptionContext);

  const blogCaptions = captions?.blog ?? {};
  const {
    mainTitle,
    combinedButton,
    combinedButtonUrl
  } = blogCaptions;

  // Newest first, with reading time worked out from the article text.
  const allBlogs = (data?.allContentfulBlog?.nodes ?? [])
    .map((b) => ({ ...b, readMinutes: readMinutes(b.mainDescription?.raw) }))
    .sort(byNewest);

  const blogs =
    typeof limit === "number"
      ? allBlogs.slice(0, limit)
      : allBlogs;

  return (
    <section className="blogs">
      {mainTitle && (
        <div className="blogs__title">
          <h2 className="heading-2 heading-2--dark">
            {mainTitle}
          </h2>
        </div>
      )}

      <div className="blogGrid">
        <BlogGrid blogs={blogs} />
      </div>

      {footerButton && combinedButton && combinedButtonUrl && (
        <div className="blogs__footer">
          <Button
            specifiedClass="blogs__footer-button"
            wide
            caption={combinedButton}
            url={combinedButtonUrl}
          />
        </div>
      )}
    </section>
  );
};

export default Blogs;
