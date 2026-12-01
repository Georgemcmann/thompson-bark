# Thompson Bark — Dog Grooming Website

A complete, conversion-focused website for **Thompson Bark**, a low-stress dog grooming salon at **33 E Railroad Avenue, Jamesburg, NJ 08831, USA** — built with **HTML5, CSS3 and vanilla JavaScript only** (no frameworks, no build dependencies).

Every business detail lives in **one file**: [`js/config.js`](js/config.js). Edit it, run one command, deploy.

---

## 1. Quick start

```bash
# serve locally (recommended — mirrors production)
python3 -m http.server 8000
# → http://localhost:8000

# or just open index.html (fonts fall back to system fonts on file://)
```

No `npm install` required. `node build.mjs` uses only the Node core (Node ≥ 16).

## 2. What is configured (verified business information)

| Item | Value |
| --- | --- |
| Name | Thompson Bark |
| Address | 33 E Railroad Avenue, Jamesburg, NJ 08831, USA |
| Phone | +1 (732) 992-5565 (clickable `tel:` everywhere) |
| Positioning | Low-stress grooming · certified groomers · gentle handling · personalized attention · **by appointment only** |
| Services | Full-Service Grooming · Bath and Blow Dry · De-shedding · Teeth Brushing · Ear Cleaning |
| Hours | Tue–Sat 9 AM–5 PM, Sun/Mon closed — **provisional, confirm before launch** |

Everything else flows from `js/config.js`: brand colours, services, gallery,
highlight cards, FAQ, opening hours, SEO and social metadata.

## 3. ⚠️ Confirm before production launch

These items are **deliberately not invented** and still need the business's input:

1. **Final domain** — set `SEO_CONFIG.siteUrl` (or `BUSINESS_CONFIG.websiteUrl`) in `js/config.js`. Until then all canonical/OG/sitemap URLs use the clearly-marked placeholder `https://www.thompsonbark.example`. Then re-run `node build.mjs`.
2. **Opening hours** — published advertisement says Tue–Sat 9–5, closed Sun/Mon. Marked as provisional on the page; confirm with the business.
3. **Prices** — none are published. Service cards honestly say *"Contact us for pricing"*. When prices are verified add `priceFrom` per service in `SERVICES` and `SEO_CONFIG.priceRange`.
4. **Email address** — not verified, so email links are hidden and omitted from the schema. Add `BUSINESS_CONFIG.email` when available.
5. **Google Maps embed** — a styled "Get Directions" card links to Google Maps; swap in a real `<iframe>` embed if wanted (commented snippet sits right above it in `index.html`).
6. **Coordinates** — `SEO_CONFIG.geo` is empty; add only when the business supplies them.
7. **Social profiles** — Instagram/Facebook/WhatsApp fields are empty; links stay hidden until real URLs are added.
8. **Photos** — all photography is **illustrative demo imagery**, clearly labelled on the page. Replace `assets/images/*` with the salon's own work (keep file names, or update paths in `GALLERY`/`SERVICES`).
9. **Reviews** — no testimonials are fabricated. The "Why Pet Parents Love Thompson Bark" section uses factual service attributes; customer reviews do mention **Tina and Carmen** (kept to that verified fact — no invented surnames, bios, qualifications or photos). When verified review excerpts exist, they can replace individual slides in `TESTIMONIALS`.
10. **Counters** — the About stats show verified facts only (5 services · 100% by-appointment · 5 days a week). Replace with real numbers once available.
11. **Privacy Policy & Terms** — modal placeholders; replace with the salon's real policies.

## 4. Rebuild the static SEO layer (always after config edits)

```bash
node build.mjs
```

This rewrites in `index.html`: the `<title>`, meta description, canonical URL, **Open Graph + Twitter Card tags**, JSON-LD structured data (`LocalBusiness` + `WebSite` + `FAQPage`), and all config-driven content blocks (services, gallery, highlight slides, FAQ, hours, counters, footer services) as static, crawler-visible HTML. It also refreshes `sitemap.xml`.

Social crawlers (WhatsApp/Facebook/iMessage/X/LinkedIn) **do not execute JavaScript** — the baked tags are the source of truth for link previews. The OG image (`assets/images/social-preview.jpg`, 1200×630, forest-green/sage branding) ships as JPG + WebP twin.

Preview tags with the Facebook Sharing Debugger, LinkedIn Post Inspector or X Card Validator once the real domain is set.

## 5. Booking = phone (no fake booking system)

Thompson Bark is **by appointment only** and no online booking provider exists, so:

- `BUSINESS_CONFIG.bookingUrl` is set to `tel:+17329925565` — every "Call to Book" button dials the salon.
- The booking section offers **Call Thompson Bark · Get Directions · Enquire About Grooming**.
- There is **no WhatsApp button and no fabricated online-booking flow**. If the salon later adopts a booking provider, set `bookingUrl` to that URL and the CTAs re-point automatically.

The contact form validates in the browser only (accessible errors, no data sent). To receive enquiries, connect Formspree/Netlify Forms or a backend (instructions inline in `index.html` + `js/main.js` → `initForm()`).

## 6. Loading screen, favicon & brand assets

- **Dog loading screen** — preserved: original running-dog SVG (wagging tail, flopping ear, bobbing head, stamping paw prints + progress bar), recoloured to forest green / sage / cream / peach, branded "Thompson Bark". First full page load per session only, 3.2 s failsafe, `prefers-reduced-motion` respected, removed from the DOM after use.
- **Dog favicon** — `assets/favicon.svg` (forest badge, peach ears, cream face) + `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (180×180). Referenced in `<head>` with relative paths so it works from any folder.
- **Logo** — `assets/logo.svg`, used in nav, loader and footer.
- To tweak the mark: edit the commented SVG shapes and re-export the PNGs (or regenerate with the project's asset script).

## 7. Fonts, images & accessibility

- **Fraunces** (display) + **Nunito** (body) are self-hosted in `assets/fonts/` — no third-party CDN.
- Photography ships as WebP with AVIF twins via `<picture>`, lazy-loaded except the hero, all with explicit dimensions and descriptive alt text.
- Skip link, focus-visible states, keyboard-operable nav drawer (focus trap + Esc), lightbox (Esc/arrows/focus return), accordion `aria-*`, carousel labels + autoplay pause, form `role="alert"` errors.
- Contrast: body text, buttons, eyebrows and card copy meet WCAG AA against the cream/white/sage surfaces (deep-terracotta `#A95430` is the derived accent for text/icons).

## 8. Brand palette (CSS custom properties)

| Token | Value | Use |
| --- | --- | --- |
| `--primary` | `#334C42` forest green | headings, buttons, footer, loader |
| `--secondary` | `#C7D8C1` sage green | ticker, chips, highlights |
| `--accent` | `#E9A88E` soft peach | CTAs, accents, dog collar |
| `--accent-deep` | `#A95430` deep terracotta | eyebrows, prices, links (derived) |
| `--highlight` | `#F0D3A8` warm sand | badges, floating chips (derived) |
| `--bg` | `#FBF6ED` cream | page background |
| `--text` | `#29352F` forest ink | body copy |

Re-pointing colours happens in `js/config.js` (`primaryColor` … `textColor`) at runtime, or directly in the `:root` block at the top of `css/style.css`.

## 9. Project structure

```
thompson-bark/
├── index.html          ← single-page site (SEO baked by build.mjs)
├── build.mjs           ← personalization build (node build.mjs)
├── css/
│   ├── style.css       ← design system + sections (tokens at the top)
│   ├── animations.css  ← loader, keyframes, reveals, reduced-motion
│   └── responsive.css  ← 1080 / 860 / 640 / 380 breakpoints + print
├── js/
│   ├── config.js       ← ★ EDIT ME — all business data
│   ├── render.js       ← shared HTML template builders (browser + Node)
│   ├── loader.js       ← dog loading screen logic
│   ├── seo.js          ← runtime meta/JSON-LD sync (browsers only)
│   ├── animations.js   ← IntersectionObserver reveals, counters, parallax
│   └── main.js         ← config application + all interactions
├── assets/
│   ├── fonts/          ← self-hosted Fraunces + Nunito (woff2)
│   ├── images/         ← WebP + AVIF photography, social preview
│   ├── logo.svg · favicon.svg · favicon-16x16.png · favicon-32x32.png · apple-touch-icon.png
├── sitemap.xml · robots.txt · README.md
```

## 10. Data integrity note

Every claim on the page is traceable to the business brief or the salon's published advertisement:

- No invented prices, discounts, ratings, star scores, founding dates, years of experience, team biographies, client totals, social profiles, coordinates or booking systems.
- The gallery and hero photos are explicitly labelled as illustrative demo imagery, not Thompson Bark client work.
- Third-party rating figures are not hardcoded anywhere; review markup is omitted from the structured data (Google forbids self-serving review markup for `LocalBusiness`).
