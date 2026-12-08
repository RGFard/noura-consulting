import React from "react";
import { useStaticQuery, graphql } from "gatsby";
import { useContext } from "react";

import Service from "./Service";
import Button from "../../general/Button";
import { CaptionContext } from "../../../context/CaptionContext";

const query = graphql`
{
  allContentfulService(
    sort: { order: ASC }
  ) {
    nodes {
      order
      friendlyTitle
      shortDescription
      url
      slug
      mainImage {
        gatsbyImageData(
          layout: CONSTRAINED
          placeholder: DOMINANT_COLOR
        )
      }
      redirectCaption
    }
  }
}
`;

// Old services (Dec 2026) were moved to order 10 and up. Pages that pass
// maxOrder only list the services below it (the home page shows new products only).
const Services = ({
  footerButton,
  footerUrl,
  maxOrder,
}) => {
  const data = useStaticQuery(query);

  const captions = useContext(CaptionContext);
  const servicesCaptions = captions?.services ?? {};
  const mainTitle = servicesCaptions?.mainTitle;
  const mainSubTitle = servicesCaptions?.mainSubTitle;
  const combinedButton = servicesCaptions?.combinedButton;
  const combinedButtonUrl = servicesCaptions?.combinedButtonUrl;

  return (
    <section className="services">
      <h2 className="services__title heading-2 heading-2--dark">
        {mainTitle}
      </h2>

      {mainSubTitle && (
        <p className="services__title--subtitle">
          {mainSubTitle}
        </p>
      )}

      <Service
        services={(data?.allContentfulService?.nodes ?? []).filter(
          (s) => maxOrder === undefined || (s.order ?? 0) < maxOrder
        )}
      />

      {footerButton && (
        <div className="services__footer">
          <Button
            specifiedClass="services__footer-button"
            wide
            url={combinedButtonUrl}
            caption={combinedButton}
          />
        </div>
      )}
    </section>
  );
};

export default Services;
