/* ==========================================================================
   Thompson Bark — seo.js
   Keeps the document's metadata and JSON-LD structured data in sync with
   js/config.js at runtime.

   NOTE: social media crawlers (WhatsApp, Facebook, iMessage, X, LinkedIn)
   do NOT execute JavaScript. The static tags baked into index.html are the
   source of truth for link previews — regenerate them with `node build.mjs`
   after changing config. This script is a convenience layer for browsers.
   ========================================================================== */
(function () {
  "use strict";

  if (typeof BUSINESS_CONFIG === "undefined" || !window.TBRender) return;

  const cfg = BUSINESS_CONFIG;
  const seo = typeof SEO_CONFIG !== "undefined" ? SEO_CONFIG : {};
  const hours = typeof OPENING_HOURS !== "undefined" ? OPENING_HOURS : [];
  const faqs = typeof FAQS !== "undefined" ? FAQS : [];
  const services = typeof SERVICES !== "undefined" ? SERVICES : [];
  const R = window.TBRender;

  const setMeta = (selector, attr, value) => {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  };

  /* --- Title & description --- */
  const title = seo.title || `${cfg.name} | Dog Grooming in ${cfg.city}, ${cfg.region}`;
  if (title) document.title = title;
  setMeta("meta[name='description']", "content", seo.metaDescription || cfg.description);
  setMeta("meta[name='robots']", "content", seo.robots || "index, follow");

  /* --- Canonical & social URLs (only when a real domain is configured) --- */
  const siteUrl = (seo.siteUrl || cfg.websiteUrl || "").replace(/\/$/, "");
  if (siteUrl) {
    setMeta("link[rel='canonical']", "href", `${siteUrl}/`);
    setMeta("meta[property='og:url']", "content", `${siteUrl}/`);
    const social = cfg.socialImage
      ? (cfg.socialImage.startsWith("http") ? cfg.socialImage : `${siteUrl}/${cfg.socialImage.replace(/^\//, "")}`)
      : "";
    setMeta("meta[property='og:image']", "content", social);
    setMeta("meta[name='twitter:image']", "content", social);
    setMeta("meta[property='og:title']", "content", title);
    setMeta("meta[name='twitter:title']", "content", title);
    const desc = seo.metaDescription || cfg.description;
    setMeta("meta[property='og:description']", "content", desc);
    setMeta("meta[name='twitter:description']", "content", desc);
  }

  /* --- JSON-LD structured data --- */
  const blocks = R.schemaLD(cfg, seo, hours, faqs, services);
  const targets = ["#ld-business", "#ld-website", "#ld-faq"];
  blocks.forEach((obj, i) => {
    const el = document.querySelector(targets[i]);
    if (el) el.textContent = JSON.stringify(obj);
  });

  /* --- Theme colour follows the brand palette --- */
  setMeta("meta[name='theme-color']", "content", cfg.primaryColor);
})();
