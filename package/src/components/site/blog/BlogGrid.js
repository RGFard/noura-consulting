import React from "react";
import { GatsbyImage, getImage } from "gatsby-plugin-image";

import Button from "../../general/Button";
import { chipLabel, metaLine, blogUrl } from "../../../utils/blogMeta";

const BlogGrid = ({ blogs = [] }) => {
  return blogs.map(blog => {
    const { friendlyTitle, redirectCaption, shortDescription, image } = blog;
    const url = blogUrl(blog);
    const pathToImage = getImage(image);
    const chip = chipLabel(blog);
    const meta = metaLine(blog);

    return (
      <article className="blogCard" key={url}>
        {pathToImage && (
          <GatsbyImage
            image={pathToImage}
            className="blogCard__image"
            alt={friendlyTitle}
          />
        )}

        {chip && <span className="blogChip">{chip}</span>}

        <h3 className="heading-3 heading-3--secondry-dark">
          {friendlyTitle}
        </h3>

        {meta && <div className="blogCard__meta">{meta}</div>}

        <div className="body-text">
          {shortDescription}
        </div>

        <div className="blogCard__footer">
          <Button
            specifiedClass="blogCard__button"
            url={url}
            caption={redirectCaption || "Learn more"}
          />
        </div>
      </article>
    );
  });
};

export default BlogGrid;
