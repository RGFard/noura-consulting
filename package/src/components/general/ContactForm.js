import * as React from "react";
import { useForm, ValidationError } from "@formspree/react";
import { decrypt } from "../../utils/crypto";
import { trackLead } from "../../utils/analytics";

import Button from "../general/Button";

export default function ContactForm() {
  const [state, handleSubmit] = useForm(decrypt(process.env.GATSBY_FORMSPREE_FORM_ID_ENCRYPTED));

  // Count each successful send once as a lead in Google Analytics.
  React.useEffect(() => {
    if (state.succeeded) trackLead("contact_form");
  }, [state.succeeded]);

  if (state.succeeded) {
    return (
      <div className="contactCard">
        <h3 className="contactCard__title">Thank you, your message is on its way.</h3>
        <p className="contactCard__sub">We usually reply within one business day.</p>
        <div className="contactCard__actions">
          <button type="button" className="contactCard__submit" onClick={() => window.location.reload()}>Send another message</button>
          <Button specifiedClass="contactCard__link" caption="Go home" url="/" />
        </div>
      </div>
    );
  }

  return (
    <div className="contactCard">
      <h3 className="contactCard__title">Send a message</h3>
      <p className="contactCard__sub">Goes straight to our inbox.</p>
      <form className="contactCard__form" onSubmit={handleSubmit}>
        <label htmlFor="name">Name</label>
        <input type="text" name="name" id="name" maxLength="50" autoComplete="name" />

        <label htmlFor="email">Email <span className="contactCard__req">*</span></label>
        <input type="email" name="email" id="email" maxLength="80" autoComplete="email" required />
        <ValidationError prefix="This" field="email" errors={state.errors} className="contactCard__error" />

        <label htmlFor="company">Company</label>
        <input type="text" name="company" id="company" maxLength="80" autoComplete="organization" />

        <label htmlFor="message">Message <span className="contactCard__req">*</span></label>
        <textarea name="message" id="message" maxLength="1500" rows="5" required />
        <ValidationError errors={state.errors} className="contactCard__error" />

        <button type="submit" className="contactCard__submit" disabled={state.submitting}>
          {state.submitting ? "Sending..." : "Send message"}
        </button>
      </form>
    </div>
  );
}
