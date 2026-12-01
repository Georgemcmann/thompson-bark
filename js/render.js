/* ==========================================================================
   Thompson Bark — RENDER HELPERS
   Pure HTML-string builders used by the browser (js/main.js) and by the
   build script (build.mjs) so the static, crawler-visible HTML and the
   JavaScript-rendered HTML are always identical.
   No DOM access here — safe to run in Node.
   ========================================================================== */
(function (root) {
  "use strict";

  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const CURRENCY_SYMBOLS = { GBP: "£", USD: "$", CAD: "CA$", AUD: "A$", EUR: "€", NZD: "NZ$" };

  function currencySymbol(cfg) {
    return CURRENCY_SYMBOLS[(cfg.currency || "USD").toUpperCase()] || (cfg.currency || "$") + " ";
  }

  /* Services without a verified price render an honest "Contact us for
     pricing" label instead of an invented number. */
  function priceLabel(cfg, amount) {
    if (amount === undefined || amount === null || amount === "") {
      return "Contact us for pricing";
    }
    let sym = currencySymbol(cfg);
    let num = String(amount);
    try {
      num = new Intl.NumberFormat(cfg.locale || "en-US", { maximumFractionDigits: 0 }).format(amount);
    } catch (e) { /* Intl unavailable — keep plain number */ }
    return `From ${sym}${num}`;
  }

  function servicesHTML(cfg, services) {
    return (services || []).map((s, i) => `
      <article class="service-card" data-reveal data-style="style-${(i % 4) + 1}">
        <figure class="service-card__media">
          <picture>
            <source srcset="${esc(s.image.replace(/\.webp$/, ".avif"))}" type="image/avif">
            <img src="${esc(s.image)}" alt="${esc(s.imageAlt)}" width="800" height="600" loading="lazy" decoding="async">
          </picture>
          ${s.duration ? `<span class="service-card__duration">${esc(s.duration)}</span>` : ""}
        </figure>
        <div class="service-card__body">
          <h3 class="service-card__title">${esc(s.name)}</h3>
          <p class="service-card__desc">${esc(s.description)}</p>
          <div class="service-card__foot">
            <span class="service-card__price">${priceLabel(cfg, s.priceFrom)}</span>
            <a class="btn btn--small btn--primary" href="${esc(cfg.bookingUrl || "#booking")}" data-book aria-label="Call to book ${esc(s.name)}">Call to book</a>
          </div>
        </div>
      </article>`).join("\n");
  }

  function galleryHTML(cfg, gallery) {
    return (gallery || []).map((g, i) => `
      <figure class="gallery-item${g.tag === "Before & After" ? " gallery-item--ba" : ""}" data-reveal>
        <button class="gallery-item__btn" type="button" data-lightbox-open data-index="${i}" aria-label="Enlarge image: ${esc(g.caption)}">
          <picture>
            <source srcset="${esc(g.src.replace(/\.webp$/, ".avif"))}" type="image/avif">
            <img src="${esc(g.src)}" alt="${esc(g.alt)}" width="1000" height="750" loading="lazy" decoding="async">
          </picture>
          <span class="gallery-item__veil" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          </span>
        </button>
        <figcaption class="gallery-item__caption">${g.tag === "Before & After" ? '<b class="ba-badge">Before &amp; After</b> ' : ""}${esc(g.caption)}</figcaption>
      </figure>`).join("\n");
  }

  /* "Why Pet Parents Love Thompson Bark" slides — factual attribute cards.
     No fabricated names, dogs, ratings or quotes: each slide carries an
     icon, an attribute title and the factual copy from config. */
  function testimonialsHTML(cfg, testimonials) {
    return (testimonials || []).map((t, i) => `
      <figure class="t-slide" ${i === 0 ? 'aria-hidden="false"' : 'aria-hidden="true"'} aria-roledescription="slide" aria-label="${i + 1} of ${(testimonials || []).length}">
        <span class="t-slide__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false"><use href="#i-${esc(t.icon || "paw")}"/></svg>
        </span>
        <p class="t-slide__text">${esc(t.text)}</p>
        <figcaption class="t-slide__attr">${esc(t.title)}</figcaption>
      </figure>`).join("\n");
  }

  function faqsHTML(cfg, faqs) {
    return (faqs || []).map((f, i) => `
      <div class="faq-item" data-reveal>
        <h3 class="faq-item__heading">
          <button class="faq-item__btn" type="button" aria-expanded="false" aria-controls="faq-panel-${i}" id="faq-btn-${i}">
            <span>${esc(f.q)}</span>
            <span class="faq-item__icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          </button>
        </h3>
        <div class="faq-item__panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-btn-${i}" hidden>
          <div class="faq-item__inner"><p>${esc(f.a)}</p></div>
        </div>
      </div>`).join("\n");
  }

  function hoursRowsHTML(cfg, hours) {
    return (hours || []).map((h) =>
      h.closed
        ? `<tr><th scope="row">${esc(h.label)}</th><td><span class="closed-chip">Closed</span></td></tr>`
        : `<tr><th scope="row">${esc(h.label)}</th><td>${esc(fmtTime(h.opens))} – ${esc(fmtTime(h.closes))}</td></tr>`
    ).join("\n");
  }

  function fmtTime(t) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
    if (!m) return t || "";
    let h = Number(m[1]);
    const ampm = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return `${h}:${m[2]}${ampm}`;
  }

  function countersHTML(counters) {
    return (counters || []).map((c) => `
      <div class="counter" data-reveal data-target="${Number(c.value)}" data-suffix="${esc(c.suffix || "")}" data-decimals="${c.decimals || 0}">
        <span class="counter__value">0${esc(c.suffix || "")}</span>
        <span class="counter__label">${esc(c.label)}</span>
      </div>`).join("\n");
  }

  function footerServicesHTML(services) {
    return (services || []).map((s) =>
      `<li><a href="#services">${esc(s.name)}</a></li>`).join("\n");
  }

  /* ---- JSON-LD builders (array of schema objects) ---- */
  function schemaLD(cfg, seo, hours, faqs, services) {
    const siteUrl = (seo && seo.siteUrl) || cfg.websiteUrl || "https://www.thompsonbark.example";
    const base = siteUrl.replace(/\/$/, "");
    const socials = [];
    if (cfg.instagram) socials.push(cfg.instagram);
    if (cfg.facebook) socials.push(cfg.facebook);
    if (cfg.whatsapp) socials.push(`https://wa.me/${String(cfg.whatsapp).replace(/\D/g, "")}`);

    const address = {
      "@type": "PostalAddress",
      streetAddress: cfg.streetAddress || cfg.address,
      addressLocality: cfg.city,
      addressRegion: cfg.region,
      addressCountry: cfg.country
    };
    if (cfg.postcode) address.postalCode = cfg.postcode;

    const business = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": `${base}/#business`,
      "name": cfg.name,
      "description": (seo && seo.metaDescription) || cfg.description,
      "slogan": cfg.tagline,
      "url": base,
      "telephone": cfg.phone,
      "image": [`${base}/assets/images/social-preview.jpg`, `${base}/assets/images/hero-dog.webp`],
      "logo": `${base}/assets/logo.svg`,
      "currenciesAccepted": cfg.currency,
      "address": address,
      "openingHoursSpecification": (hours || [])
        .filter((h) => !h.closed && h.days && h.days.length)
        .map((h) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: h.days,
          opens: h.opens,
          closes: h.closes
        }))
    };
    if (cfg.email) business.email = cfg.email;
    if (seo && seo.priceRange) business.priceRange = seo.priceRange;
    if (socials.length) business.sameAs = socials;
    if (seo && seo.geo && seo.geo.latitude && seo.geo.longitude) {
      business.geo = { "@type": "GeoCoordinates", latitude: seo.geo.latitude, longitude: seo.geo.longitude };
    }
    if (services && services.length) {
      business.hasOfferCatalog = {
        "@type": "OfferCatalog",
        name: "Grooming services",
        itemListElement: services.map((s) => {
          const offer = {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.name, description: s.description }
          };
          if (s.priceFrom !== undefined && s.priceFrom !== null && s.priceFrom !== "") {
            offer.priceCurrency = cfg.currency;
            offer.price = s.priceFrom;
            offer.priceSpecification = { "@type": "PriceSpecification", minPrice: s.priceFrom, priceCurrency: cfg.currency };
          }
          return offer;
        })
      };
    }

    const website = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${base}/#website`,
      "url": base,
      "name": cfg.name,
      "description": cfg.description,
      "publisher": { "@id": `${base}/#business` },
      "inLanguage": cfg.locale || "en-US"
    };

    const faqPage = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${base}/#faq`,
      "mainEntity": (faqs || []).map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    };

    return [business, website, faqPage];
  }

  const TBRender = {
    esc, currencySymbol, priceLabel, servicesHTML, galleryHTML,
    testimonialsHTML, faqsHTML, hoursRowsHTML, fmtTime, schemaLD,
    countersHTML, footerServicesHTML
  };

  root.TBRender = TBRender;
})(typeof window !== "undefined" ? window : globalThis);
