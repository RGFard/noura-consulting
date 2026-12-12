import * as React from "react";
import { graphql } from "gatsby";

import "../sass/style.scss";
import { trackLead, trackEvent } from "../utils/analytics";
import SeoHead from "../components/general/Head";
import Video from "../components/general/Video";
import ContactForm from "../components/general/ContactForm";

export default function ContactPage({ data }) {

  const {
    file
  } = data.allContentfulAsset.nodes[0];

  return (
    <>

      <main className="template2">
        <Video src={file.url} title="Contact Us" dark />

        <section className="contactPage">
          <div className="contactPage__info">
            <h1 className="contactPage__heading">Talk to us about keeping your AI under control</h1>
            <p className="contactPage__lead">
              Whether you're testing AI before launch or need guardrails on systems already live,
              tell us what you're working on. We usually reply within one business day.
            </p>
            <div className="contactPage__ways">
              <a className="contactWay" href="mailto:contact@datanexuscore.com?subject=Enquiry%20from%20datanexuscore.com" onClick={() => trackLead("email_link")}>
                <span className="contactWay__icon contactWay__icon--email">@</span>
                <span>
                  <b className="contactWay__title">Email</b>
                  <span className="contactWay__text">contact@datanexuscore.com</span>
                </span>
              </a>
              <a className="contactWay" href="https://www.linkedin.com/company/datanexuscore" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("contact_linkedin_click", { page_path: "/contact/" })}>
                <span className="contactWay__icon contactWay__icon--linkedin">in</span>
                <span>
                  <b className="contactWay__title">LinkedIn</b>
                  <span className="contactWay__text">Follow the "Why Big Tech Buys AI" series and message us there</span>
                </span>
              </a>
            </div>
            <p className="contactPage__note">
              Early access to our products and practice databases is open. Mention it in your message.
            </p>
          </div>
          <ContactForm />
        </section>
      </main>
    </>
  );
}


export const query = graphql`
query ContactPageData {
    allContentfulAsset(
      filter: {
        title: { eq: "contact-top-banner" }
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

export const Head = ({ location }) => <SeoHead path={location.pathname} breadcrumbs={[{ name: "Contact", path: "/contact/" }]} pageTitle="Contact Us" description="Contact DataNexus core about early access to our AI control products and practice databases." />;
