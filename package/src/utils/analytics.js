// Sends events to Google Analytics (gtag is loaded in gatsby-ssr.js, production only).
// "generate_lead" is Google's standard name for a lead; mark it as a key event in
// Analytics (Admin > Data display > Events) to count leads in reports.
export const trackEvent = (name, params = {}) => {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
};

export const trackLead = (method) =>
  trackEvent("generate_lead", { method, page_path: window.location.pathname });
