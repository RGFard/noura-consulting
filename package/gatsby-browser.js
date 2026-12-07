// gatsby-browser.js
import React from "react";
import Layout from "./src/components/layout/Layout";
import "./src/sass/style.scss";

// Before Dec 2026 the site was served without Cache-Control headers, so browsers
// kept old copies of page data for weeks. Once per browser, re-download the data
// for the first page opened so visitors see current content.
const CACHE_REFRESH_KEY = "dn-cache-refresh-2026-12";

const pageDataUrl = (pathname) => {
  const path = pathname.replace(/^\/|\/$/g, "");
  return `/page-data/${path === "" ? "index" : path}/page-data.json`;
};

export const onClientEntry = async () => {
  if (process.env.NODE_ENV !== "production") return;
  try {
    if (window.localStorage.getItem(CACHE_REFRESH_KEY)) return;
    const reload = (url) => fetch(url, { cache: "reload" });
    const [, pageRes] = await Promise.all([
      reload("/page-data/app-data.json"),
      reload(pageDataUrl(window.location.pathname)),
    ]);
    if (pageRes.ok) {
      const { staticQueryHashes = [] } = await pageRes.json();
      await Promise.all(
        staticQueryHashes.map((hash) => reload(`/page-data/sq/d/${hash}.json`))
      );
    }
    window.localStorage.setItem(CACHE_REFRESH_KEY, "1");
  } catch (e) {
    // Never block the page over this.
  }
};

export const wrapPageElement = ({ element }) => (
  <Layout>{element}</Layout>
);

export const onRouteUpdate = ({ location }) => {
  if (process.env.NODE_ENV !== "production") return;

  if (!window.gtag) return;

  window.gtag("event", "page_view", {
    page_path: location.pathname + location.search,
  });
};
