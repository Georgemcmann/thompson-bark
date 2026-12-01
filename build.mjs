/* ==========================================================================
   Thompson Bark — build.mjs
   Personalisation / build step. Run after editing js/config.js:

       node build.mjs

   It rewrites, in index.html:
     • <title>, meta description, robots, canonical URL
     • Open Graph + Twitter Card tags (crawler-proof social previews)
     • JSON-LD structured data (LocalBusiness/PetStore + WebSite + FAQPage)
     • The config-driven content blocks (services, gallery, reviews, FAQ,
       opening hours, counters, footer services) as static, crawler-visible
       HTML — the same HTML the browser generates at runtime.
   And in sitemap.xml: the canonical URL + lastmod date.

   Zero dependencies — plain Node (>= 16).
   ========================================================================== */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), "utf8");

/* --- Load config + render helpers into globalThis (no dependencies) --- */
new Function(read("js/config.js"))();
new Function(read("js/render.js"))();

const cfg = globalThis.BUSINESS_CONFIG;
const seo = globalThis.SEO_CONFIG;
const hours = globalThis.OPENING_HOURS;
const services = globalThis.SERVICES;
const gallery = globalThis.GALLERY;
const testimonials = globalThis.TESTIMONIALS;
const faqs = globalThis.FAQS;
const counters = globalThis.COUNTERS;
const R = globalThis.TBRender;

const siteUrl = (seo.siteUrl || cfg.websiteUrl || "https://www.thompsonbark.example").replace(/\/$/, "");
const canonical = `${siteUrl}/`;
const socialImage = cfg.socialImage.startsWith("http")
  ? cfg.socialImage
  : `${siteUrl}/${cfg.socialImage.replace(/^\//, "")}`;
const title = seo.title || `${cfg.name} | Dog Grooming in ${cfg.city}`;
const description = seo.metaDescription || cfg.description;

/* --- 1. Content blocks (identical to what main.js renders at runtime) --- */
const blocks = {
  "TB:SERVICES": R.servicesHTML(cfg, services),
  "TB:GALLERY": R.galleryHTML(cfg, gallery),
  "TB:TESTIMONIALS": R.testimonialsHTML(cfg, testimonials),
  "TB:FAQS": R.faqsHTML(cfg, faqs),
  "TB:HOURS": R.hoursRowsHTML(cfg, hours),
  "TB:COUNTERS": R.countersHTML(counters),
  "TB:FOOTER-SERVICES": R.footerServicesHTML(services)
};

/* --- 2. Structured data --- */
const [businessLD, websiteLD, faqLD] = R.schemaLD(cfg, seo, hours, faqs, services);

/* --- 3. Patch index.html --- */
let html = read("index.html");

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

for (const [marker, content] of Object.entries(blocks)) {
  const open = `<!--${marker}-->`;
  const close = `<!--/${marker}-->`;
  const inner = `${open}\n${content.trimEnd()}\n${close}`;
  if (html.includes(close)) {
    // Already baked on a previous run — refresh the block between markers
    html = html.replace(new RegExp(`${escapeRe(open)}[\\s\\S]*?${escapeRe(close)}`), inner);
  } else if (html.includes(open)) {
    html = html.replaceAll(open, inner);
  } else {
    console.warn(`  ! marker missing in index.html: ${open}`);
  }
}

const esc = R.esc;
const patch = (re, value, label) => {
  if (!re.test(html)) { console.warn(`  ! meta not found: ${label}`); return; }
  html = html.replace(re, (_, p1, _m, p3) => `${p1}${value}${p3}`);
};

patch(/(<title data-build="title">)(.*?)(<\/title>)/s, esc(title), "title");
patch(/(<meta name="description" data-build="description" content=")(.*?)(")/s, esc(description), "meta description");
patch(/(<meta name="robots" data-build="robots" content=")(.*?)(")/s, esc(seo.robots || "index, follow"), "robots");
patch(/(<link rel="canonical" data-build="canonical" href=")(.*?)(")/s, esc(canonical), "canonical");
patch(/(<meta property="og:site_name" data-build="og:site_name" content=")(.*?)(")/s, esc(cfg.name), "og:site_name");
patch(/(<meta property="og:title" data-build="og:title" content=")(.*?)(")/s, esc(title), "og:title");
patch(/(<meta property="og:description" data-build="og:description" content=")(.*?)(")/s, esc(description), "og:description");
patch(/(<meta property="og:url" data-build="og:url" content=")(.*?)(")/s, esc(canonical), "og:url");
patch(/(<meta property="og:image" data-build="og:image" content=")(.*?)(")/s, esc(socialImage), "og:image");
patch(/(<meta property="og:image:alt" data-build="og:image:alt" content=")(.*?)(")/s, esc(seo.ogImageAlt || `${cfg.name} — ${cfg.description}`), "og:image:alt");
patch(/(<meta name="twitter:title" data-build="twitter:title" content=")(.*?)(")/s, esc(title), "twitter:title");
patch(/(<meta name="twitter:description" data-build="twitter:description" content=")(.*?)(")/s, esc(description), "twitter:description");
patch(/(<meta name="twitter:image" data-build="twitter:image" content=")(.*?)(")/s, esc(socialImage), "twitter:image");

const ldRe = (id) => new RegExp(`(<script type="application/ld\\+json" data-build="ld-${id}" id="ld-${id}">)(.*?)(</script>)`, "s");
patch(ldRe("business"), JSON.stringify(businessLD, null, 1), "ld-business");
patch(ldRe("website"), JSON.stringify(websiteLD, null, 1), "ld-website");
patch(ldRe("faq"), JSON.stringify(faqLD, null, 1), "ld-faq");

writeFileSync(join(here, "index.html"), html);

/* --- 4. Patch sitemap.xml --- */
try {
  let sitemap = read("sitemap.xml");
  const today = new Date().toISOString().slice(0, 10);
  sitemap = sitemap
    .replace(/(<loc>)(.*?)(<\/loc>)/, `<loc>${canonical}</loc>`)
    .replace(/(<lastmod>)(.*?)(<\/lastmod>)/, `<lastmod>${today}</lastmod>`);
  writeFileSync(join(here, "sitemap.xml"), sitemap);
} catch (e) {
  console.warn("  ! sitemap.xml not patched:", e.message);
}

/* --- 5. Report --- */
const usingPlaceholder = !seo.siteUrl && !cfg.websiteUrl;
console.log(`\n✅ Build complete for “${cfg.name}”`);
console.log(`   Title:        ${title}`);
console.log(`   Canonical:    ${canonical}`);
console.log(`   OG image:     ${socialImage}`);
console.log(`   Services:     ${services.length} · Gallery: ${gallery.length} · Reviews: ${testimonials.length} · FAQ: ${faqs.length}`);
if (usingPlaceholder) {
  console.log(`\n   ⚠️  Using the placeholder domain ${siteUrl}`);
  console.log(`   Social previews and canonical URLs only work on your real domain.`);
  console.log(`   → set SEO_CONFIG.siteUrl (or BUSINESS_CONFIG.websiteUrl) in js/config.js and re-run: node build.mjs`);
}
