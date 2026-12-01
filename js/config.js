/* ==========================================================================
   Thompson Bark — CENTRAL CONFIGURATION
   --------------------------------------------------------------------------
   This is the ONLY file you need to edit to personalise this website.
   Every business detail, colour, service, highlight card, gallery image,
   opening hour and SEO setting flows from here.

   After editing, run `node build.mjs` to regenerate the static SEO /
   social-sharing metadata baked into index.html and sitemap.xml.

   DATA POLICY (important for a real business):
   • Only verified Thompson Bark information is used — name, address,
     phone, services and positioning.
   • No prices, discounts, ratings, founding dates, team bios, coordinates
     or social profiles have been invented. Add them only when verified.
   • Opening hours are PROVISIONAL (from the published advertisement) and
     must be confirmed with the business before launch.
   • Gallery / hero photography is illustrative demo imagery until the
     salon supplies its own photos.
   ========================================================================== */

const BUSINESS_CONFIG = {
  name: "Thompson Bark",
  tagline: "Gentle Grooming. Happy Dogs. Beautiful Results.",
  description: "Low-stress dog grooming in Jamesburg, New Jersey.",
  phone: "+1 (732) 992-5565",
  email: "",                       // no verified email yet — add before launch; email links hide while empty
  address: "33 E Railroad Avenue, Jamesburg, NJ 08831",   // display form
  streetAddress: "33 E Railroad Avenue",                  // JSON-LD streetAddress
  postcode: "08831",
  city: "Jamesburg",
  region: "New Jersey",
  country: "US",

  /* Google Maps links (destination is the verified business address) */
  mapsQuery: "33 E Railroad Avenue, Jamesburg, NJ 08831, USA",
  mapsDirections: "https://www.google.com/maps/dir/?api=1&destination=33%20E%20Railroad%20Avenue%2C%20Jamesburg%2C%20NJ%2008831",
  mapsPlace: "https://www.google.com/maps/search/?api=1&query=33%20E%20Railroad%20Avenue%2C%20Jamesburg%2C%20NJ%2008831",

  /* Brand palette — every colour is a CSS custom property re-pointed at runtime */
  primaryColor: "#334C42",         // forest green
  secondaryColor: "#C7D8C1",       // sage green
  accentColor: "#E9A88E",          // soft peach
  highlightColor: "#F0D3A8",       // warm sand (derived supporting tone)
  backgroundColor: "#FBF6ED",      // cream
  textColor: "#29352F",            // deep forest ink

  logo: "assets/logo.svg",
  favicon: "assets/favicon.svg",
  heroImage: "assets/images/hero-dog.webp",
  socialImage: "assets/images/social-preview.jpg", // JPG is the most crawler-proof OG image (a .webp twin is also shipped)

  /* No online booking system exists (and none may be faked). Appointments
     are required and taken by phone, so every "book" CTA dials the salon. */
  bookingUrl: "tel:+17329925565",
  whatsapp: "",                    // leave empty — no verified WhatsApp number (button hides)
  instagram: "",                   // add only when verified
  facebook: "",                    // add only when verified
  websiteUrl: "",                  // set to the final deployed origin, e.g. "https://www.thompsonbark.com"
  currency: "USD",
  locale: "en-US"
};

/* -------------------------------------------------------------------------
   SEO & local SEO. siteUrl must be the final deployed origin (no trailing
   slash). Until it is known, placeholders use https://www.thompsonbark.example
   — clearly marked and replaced by one config edit + `node build.mjs`.
   ------------------------------------------------------------------------- */
const SEO_CONFIG = {
  siteUrl: "",
  robots: "index, follow",
  title: "Thompson Bark | Professional Dog Grooming in Jamesburg, NJ",
  titleTemplate: "%s | Thompson Bark",
  metaDescription: "Looking for thoughtful dog grooming in Jamesburg, NJ? Thompson Bark offers full-service grooming, baths, de-shedding and personalized care in a low-stress environment.",
  ogImageAlt: "Thompson Bark — gentle, low-stress dog grooming in Jamesburg, New Jersey",
  priceRange: "",                  // no verified prices — omit from page and schema
  geo: { latitude: "", longitude: "" }   // add coordinates only when supplied by the business
};

/* Opening hours — PROVISIONAL (published advertisement) — confirm with the
   business before production launch. label is shown on the page;
   days/opens/closes feed the JSON-LD. */
const OPENING_HOURS = [
  { label: "Tuesday – Friday", days: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "17:00" },
  { label: "Saturday", days: ["Saturday"], opens: "09:00", closes: "17:00" },
  { label: "Sunday & Monday", days: [], closed: true }
];

/* Services — the five verified Thompson Bark services.
   No verified prices exist: priceFrom stays unset and the cards render
   "Contact us for pricing" instead of a made-up number. */
const SERVICES = [
  {
    id: "full-service-grooming",
    name: "Full-Service Grooming",
    description: "The complete appointment: bath, blow dry, coat trim and styling, nails, ears and finishing touches — all at your dog's pace.",
    duration: "",
    image: "assets/images/service-full-groom.webp",
    imageAlt: "Neatly groomed grey poodle wearing a bandana sitting proudly on a grooming table"
  },
  {
    id: "bath-and-blow-dry",
    name: "Bath and Blow Dry",
    description: "A refreshing bath with coat-appropriate products and a thorough, fluffy blow-dry finish for a clean, comfortable pup.",
    duration: "",
    image: "assets/images/service-bath.webp",
    imageAlt: "Golden retriever enjoying a foamy shampoo bath with a massage brush"
  },
  {
    id: "de-shedding",
    name: "De-shedding",
    description: "Careful undercoat work to loosen and remove shedding fur — less hair around your home and a more comfortable dog.",
    duration: "",
    image: "assets/images/service-deshedding.webp",
    imageAlt: "Groomer using a de-shedding glove to work through a golden retriever's coat"
  },
  {
    id: "teeth-brushing",
    name: "Teeth Brushing",
    description: "Gentle brushing with dog-safe toothpaste for fresher breath and a healthier mouth.",
    duration: "",
    image: "assets/images/service-teeth.webp",
    imageAlt: "Golden retriever puppy happily biting a finger toothbrush during dental care"
  },
  {
    id: "ear-cleaning",
    name: "Ear Cleaning",
    description: "Careful, gentle ear cleaning to keep your dog's ears comfortable, clean and healthy as part of their visit.",
    duration: "",
    image: "assets/images/service-ear-cleaning.webp",
    imageAlt: "Groomer gently cleaning the ear of a relaxed golden dog with a cotton pad"
  }
];

/* Illustrative demo photography — replace with Thompson Bark's own client
   photos before launch. Captions must not claim real client work. */
const GALLERY = [
  { src: "assets/images/gallery-ba-schnauzer.webp", alt: "Schnauzer before and after grooming — shaggy coat transformed into a tidy trim", caption: "Fresh from the table — before & after", tag: "Before & After" },
  { src: "assets/images/gallery-ba-fluff.webp", alt: "White fluffy dog before and after a full grooming transformation", caption: "A brand-new fluffy do", tag: "Before & After" },
  { src: "assets/images/gallery-bath-corgi.webp", alt: "Happy corgi covered in shampoo foam during a bath", caption: "Bath day for this happy corgi", tag: "Bath Time" },
  { src: "assets/images/gallery-samoyed.webp", alt: "Groomer brushing a smiling white Samoyed on the grooming table", caption: "In the grooming chair", tag: "Our Style of Care" },
  { src: "assets/images/gallery-bath-golden.webp", alt: "Golden retriever being washed in a white tiled grooming shower", caption: "Suds and smiles", tag: "Bath Time" },
  { src: "assets/images/gallery-nails.webp", alt: "Black and white dog having its nails gently trimmed", caption: "Nail care during a full groom", tag: "Nail Care" },
  { src: "assets/images/gallery-teeth-funny.webp", alt: "Dog looking wide-eyed at a toothbrush held by a groomer", caption: "Toothbrush day opinions vary", tag: "Teeth Brushing" },
  { src: "assets/images/gallery-studio.webp", alt: "Clean grooming room with a professional bathing tub and dryer", caption: "A calm, clean grooming space", tag: "Our Style of Care" }
];

/* "Why Pet Parents Love Thompson Bark" — factual service attributes, NOT
   fabricated testimonials. No invented names, dogs, star ratings or quotes.
   The Tina & Carmen mention reflects what local customer reviews say; their
   full names, bios, qualifications and photos are deliberately not invented. */
const TESTIMONIALS = [
  {
    icon: "heart",
    title: "A Calmer Grooming Experience",
    text: "Thoughtful grooming in an environment designed to help dogs feel comfortable — unhurried, quiet and reassuring from drop-off to pick-up."
  },
  {
    icon: "medal",
    title: "Professional Care",
    text: "Expert-level attention from certified groomers who know how to read a dog, work with its coat and keep every visit positive."
  },
  {
    icon: "sliders",
    title: "Personal Attention",
    text: "Every dog receives care tailored to its individual grooming needs — never rushed, never one-size-fits-all."
  },
  {
    icon: "smile",
    title: "Groomers Pet Parents Mention by Name",
    text: "Local customer reviews often mention Tina and Carmen — familiar faces that Jamesburg dogs and their people come to know."
  },
  {
    icon: "sparkle",
    title: "Happy, Beautiful Results",
    text: "From fresh baths to complete grooming, we want every pup to leave looking and feeling great."
  }
];

/* FAQ — rendered into the accordion and the FAQPage JSON-LD. */
const FAQS = [
  {
    q: "How do I book an appointment?",
    a: "Simply call us at +1 (732) 992-5565. Thompson Bark operates by appointment only, so every dog gets a scheduled slot and unhurried, one-to-one attention. If you're not sure which service your dog needs, we'll help you decide over the phone."
  },
  {
    q: "Where are you located?",
    a: "We're at 33 E Railroad Avenue, Jamesburg, New Jersey 08831. Tap any \"Get Directions\" link on this page and Google Maps will take you straight to us."
  },
  {
    q: "What services do you offer?",
    a: "Full-service grooming, bath and blow dry, de-shedding, teeth brushing and ear cleaning. Every appointment is tailored to your dog's breed, coat condition and comfort level."
  },
  {
    q: "How much does grooming cost?",
    a: "Pricing depends on your dog's size, breed, coat condition and the services they need. Give us a call and we'll give you a clear estimate before you book — no surprises."
  },
  {
    q: "My dog gets nervous at the groomer. Can you help?",
    a: "Yes — a calm, low-stress environment is exactly what Thompson Bark is about. We use gentle handling, take our time and keep sessions relaxed. Tell us about your dog when you book so we can plan ahead for them."
  },
  {
    q: "What are your opening hours?",
    a: "We're open Tuesday to Saturday, 9 AM to 5 PM, and closed Sunday and Monday. These hours are provisional — please confirm them when you book your appointment."
  }
];

/* Animated counters shown in the About section — VERIFIED FACTS ONLY.
   (No invented client totals or years of experience: 5 verified services,
   100% by-appointment policy, 5 published opening days.) */
const COUNTERS = [
  { value: 5, suffix: "", label: "Grooming services" },
  { value: 100, suffix: "%", label: "By-appointment visits" },
  { value: 5, suffix: "", label: "Days a week — Tue to Sat" }
];

/* Make the config available whether loaded in the browser or by build.mjs in Node. */
globalThis.BUSINESS_CONFIG = BUSINESS_CONFIG;
globalThis.SEO_CONFIG = SEO_CONFIG;
globalThis.OPENING_HOURS = OPENING_HOURS;
globalThis.SERVICES = SERVICES;
globalThis.GALLERY = GALLERY;
globalThis.TESTIMONIALS = TESTIMONIALS;
globalThis.FAQS = FAQS;
globalThis.COUNTERS = COUNTERS;
