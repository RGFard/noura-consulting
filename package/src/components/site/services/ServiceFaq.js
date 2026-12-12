import React from "react";

// Questions and answers at the bottom of a service page. Answers are in the page
// HTML (inside <details>), so search engines read them even while closed.
const ServiceFaq = ({ faqs }) => {
  if (!faqs?.length) return null;
  return (
    <section className="serviceFaq" aria-labelledby="service-faq-title">
      <h2 id="service-faq-title" className="heading-3 heading-3--black serviceFaq__title">
        Frequently asked questions
      </h2>
      {faqs.map(({ q, a }) => (
        <details className="serviceFaq__item" key={q}>
          <summary className="serviceFaq__question">
            <h3 className="serviceFaq__questionText">{q}</h3>
          </summary>
          <p className="body-text serviceFaq__answer">{a}</p>
        </details>
      ))}
    </section>
  );
};

export default ServiceFaq;
