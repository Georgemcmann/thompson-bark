/* ==========================================================================
   Thompson Bark — loader.js
   Custom dog loading screen: shows on the first full page load of a session,
   hides as soon as the page is ready (or after a failsafe timeout), and is
   skipped entirely for repeat visits. Fully respects prefers-reduced-motion.
   ========================================================================== */
(function () {
  "use strict";

  const loader = document.getElementById("loader");
  const root = document.documentElement;
  if (!loader) { root.classList.add("is-ready"); return; }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MIN_SHOW = reducedMotion ? 500 : 1500;   // brief brand moment, never a delay barrier
  const FAILSAFE = 3200;                          // never block access to the site
  const SESSION_KEY = "tb-loader-seen";

  let hidden = false;

  function fillLoaderText() {
    try {
      if (typeof BUSINESS_CONFIG === "undefined") return;
      const nameEl = loader.querySelector("[data-config='name']");
      const tagEl = loader.querySelector("[data-config='tagline']");
      if (nameEl) nameEl.textContent = BUSINESS_CONFIG.name;
      if (tagEl) tagEl.textContent = BUSINESS_CONFIG.tagline;
    } catch (e) { /* non-critical */ }
  }

  function hideLoader() {
    if (hidden) return;
    hidden = true;

    try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (e) { /* private mode */ }

    if (reducedMotion) {
      dismiss();
      return;
    }
    loader.classList.add("is-leaving");
    window.setTimeout(dismiss, 600); // matches the CSS fade duration
  }

  function dismiss() {
    root.classList.add("is-ready");   // releases the scroll lock
    loader.remove();                  // fully out of the DOM & a11y tree
  }

  fillLoaderText();

  /* Repeat visits in the same session: skip instantly, no animation */
  let seen = false;
  try { seen = sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) { /* private mode */ }

  if (seen) {
    loader.classList.add("is-skipped");
    root.classList.add("is-ready");
    return;
  }

  const startedAt = Date.now();

  if (document.readyState === "complete") {
    window.setTimeout(hideLoader, Math.max(0, MIN_SHOW - (Date.now() - startedAt)));
  } else {
    window.addEventListener("load", () => {
      window.setTimeout(hideLoader, Math.max(0, MIN_SHOW - (Date.now() - startedAt)));
    }, { once: true });
    window.setTimeout(hideLoader, FAILSAFE);
  }
})();
