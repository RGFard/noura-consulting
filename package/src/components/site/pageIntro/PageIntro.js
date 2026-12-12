import React from "react";

import VideoIntro from "../../../components/general/VideoIntro";
import setupRichText from "../../../utils/setupRichText";

// The intro title is the page's main heading (h1) unless the page has its own.
const PageIntro = ({ intro, headingLevel = 1 }) => {
  // Guard: render nothing if data isn't ready
  if (!intro) return null;

  const {
    friendlyTitle,
    image,
    description,
    video,
  } = intro;

  const Heading = headingLevel === 1 ? "h1" : "h2";
  const bodyDescription = setupRichText(description);

  return (
    <section className="pageIntro">
      <div className="pageIntro__row">
        {/* left column */}
        <div className="pageIntro__col pageIntro__col--left">
          <div className="pageIntro__title">
            <Heading className="heading-2 heading-2--dark">
              {friendlyTitle}
            </Heading>
          </div>

          <div className="pageIntro__text body-text">
            {bodyDescription}
          </div>
        </div>

        {/* right column */}
        <div className="pageIntro__col pageIntro__col--right">
          <VideoIntro
            src={video?.file?.url}
            imageUrl={image?.file?.url}
            description={friendlyTitle}
          />
        </div>
      </div>
    </section>
  );
};

export default PageIntro;
