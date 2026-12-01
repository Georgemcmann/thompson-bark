/* ==========================================================================
   Thompson Bark — main.js
   Applies BUSINESS_CONFIG everywhere, renders config-driven content,
   and wires up navigation, carousel, accordion, lightbox, form validation,
   legal modals and the back-to-top button. No dependencies.
   ========================================================================== */
(function () {
  "use strict";

  if (typeof BUSINESS_CONFIG === "undefined" || !window.TBRender) return;

  const cfg = BUSINESS_CONFIG;
  const seo = typeof SEO_CONFIG !== "undefined" ? SEO_CONFIG : {};
  const hours = typeof OPENING_HOURS !== "undefined" ? OPENING_HOURS : [];
  const services = typeof SERVICES !== "undefined" ? SERVICES : [];
  const gallery = typeof GALLERY !== "undefined" ? GALLERY : [];
  const testimonials = typeof TESTIMONIALS !== "undefined" ? TESTIMONIALS : [];
  const faqs = typeof FAQS !== "undefined" ? FAQS : [];
  const counters = typeof COUNTERS !== "undefined" ? COUNTERS : [];
  const R = window.TBRender;

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==========================================================================
     1. APPLY CONFIGURATION (branding, colours, links, copy)
     ========================================================================== */
  function applyConfig() {
    const rootStyle = document.documentElement.style;
    const colorVars = {
      "--primary": cfg.primaryColor,
      "--secondary": cfg.secondaryColor,
      "--accent": cfg.accentColor,
      "--highlight": cfg.highlightColor,
      "--bg": cfg.backgroundColor,
      "--text": cfg.textColor
    };
    Object.entries(colorVars).forEach(([k, v]) => { if (v) rootStyle.setProperty(k, v); });

    /* Copy blocks */
    $$("[data-config]").forEach((el) => {
      const key = el.dataset.config;
      if (cfg[key]) el.textContent = cfg[key];
    });

    /* Phone / email links (email links hide while no address is configured) */
    $$("[data-tel]").forEach((a) => {
      a.href = "tel:" + String(cfg.phone).replace(/[^+\d]/g, "");
    });
    $$("[data-email]").forEach((a) => {
      if (cfg.email) { a.href = "mailto:" + cfg.email; }
      else { a.hidden = true; }
    });

    /* Booking links */
    $$("[data-book]").forEach((a) => { a.href = cfg.bookingUrl || "#booking"; });

    /* WhatsApp */
    const waDigits = String(cfg.whatsapp || "").replace(/\D/g, "");
    const waLink = waDigits ? `https://wa.me/${waDigits}` : "";
    $$("[data-whatsapp]").forEach((a) => {
      if (waLink) { a.href = waLink; a.hidden = false; } else { a.hidden = true; }
    });

    /* Social profiles (hidden unless configured) */
    $$(["instagram", "facebook"].map((n) => `[data-social='${n}']`).join(",")).forEach((a) => {
      const key = a.dataset.social;
      const url = cfg[key] || "";
      if (url) { a.href = url; a.hidden = false; }
    });

    /* Hero image from config */
    const heroImg = $("#hero-img");
    if (heroImg && cfg.heroImage && heroImg.getAttribute("src") !== cfg.heroImage) {
      heroImg.setAttribute("src", cfg.heroImage);
    }

    /* Address links → Google Maps */
    $$("[data-maps]").forEach((a) => { a.href = cfg.mapsPlace || cfg.mapsDirections || "#"; });
    $$("[data-maps-directions]").forEach((a) => { a.href = cfg.mapsDirections || cfg.mapsPlace || "#"; });

    /* Footer year */
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ==========================================================================
     2. RENDER CONFIG-DRIVEN CONTENT (services, gallery, reviews, FAQ…)
     ========================================================================== */
  function renderContent() {
    const set = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };

    set("#services-grid", R.servicesHTML(cfg, services));
    set("#gallery-grid", R.galleryHTML(cfg, gallery));
    set("#t-track", R.testimonialsHTML(cfg, testimonials));
    set("#faq-list", R.faqsHTML(cfg, faqs));
    set("#hours-rows", R.hoursRowsHTML(cfg, hours));
    set("#counters", R.countersHTML(counters));
    set("#footer-services", R.footerServicesHTML(services));

    /* Booking enquiry dropdown */
    const select = $("#f-service");
    if (select) {
      services.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.name;
        opt.textContent = s.name;
        select.appendChild(opt);
      });
    }
  }

  /* ==========================================================================
     3. NAVIGATION (sticky shadow, mobile drawer, active section)
     ========================================================================== */
  function initNav() {
    const header = $(".header");
    const toggle = $("#nav-toggle");
    const links = $("#nav-links");
    if (!header || !toggle || !links) return;

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const setOpen = (open) => {
      links.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", open);
      if (open) {
        const first = links.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      } else {
        toggle.focus({ preventScroll: true });
      }
    };
    const isOpen = () => links.classList.contains("is-open");

    toggle.addEventListener("click", () => setOpen(!isOpen()));

    /* Link clicks inside the drawer close it */
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });

    /* A click anywhere else (dimmed backdrop included) closes it */
    document.addEventListener("click", (e) => {
      if (!isOpen()) return;
      if (toggle.contains(e.target) || links.contains(e.target)) return;
      setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key === "Tab") {
        const focusables = $$("a, button", links).filter((el) => !el.hidden);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* Active section highlighting */
    const sectionIds = ["home", "services", "about", "gallery", "reviews", "contact"];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      const navIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          $$(".nav__link").forEach((l) => {
            l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      }, { rootMargin: "-38% 0px -55% 0px" });
      sections.forEach((s) => navIO.observe(s));
    }
  }

  /* ==========================================================================
     4. TESTIMONIAL CAROUSEL
     ========================================================================== */
  function initCarousel() {
    const track = $("#t-track");
    const viewport = $("#t-viewport");
    const prev = $("#t-prev");
    const next = $("#t-next");
    const dotsWrap = $("#t-dots");
    if (!track || !viewport || !track.children.length) return;

    const slides = Array.from(track.children);
    let index = 0;
    let timer = null;
    const AUTOPLAY = 6500;

    if (dotsWrap) {
      slides.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "t-dot" + (i === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", `Go to review ${i + 1}`);
        dot.setAttribute("role", "tab");
        dot.addEventListener("click", () => { go(i); restart(); });
        dotsWrap.appendChild(dot);
      });
    }
    const dots = dotsWrap ? Array.from(dotsWrap.children) : [];

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((s, j) => s.setAttribute("aria-hidden", String(j !== index)));
      dots.forEach((d, j) => d.classList.toggle("is-active", j === index));
    }
    function restart() {
      if (reducedMotion) return;
      stop();
      timer = window.setInterval(() => go(index + 1), AUTOPLAY);
    }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }

    if (prev) prev.addEventListener("click", () => { go(index - 1); restart(); });
    if (next) next.addEventListener("click", () => { go(index + 1); restart(); });

    /* Pause when hovered, focused, or the tab is hidden */
    viewport.addEventListener("mouseenter", stop);
    viewport.addEventListener("mouseleave", restart);
    viewport.addEventListener("focusin", stop);
    viewport.addEventListener("focusout", restart);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : restart()));

    /* Touch swipe */
    let startX = null;
    viewport.addEventListener("pointerdown", (e) => { startX = e.clientX; }, { passive: true });
    viewport.addEventListener("pointerup", (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 44) go(index + (dx < 0 ? 1 : -1));
      startX = null;
      restart();
    }, { passive: true });

    go(0);
    restart();
  }

  /* ==========================================================================
     5. FAQ ACCORDION (single open, animated height)
     ========================================================================== */
  function initFaq() {
    const list = $("#faq-list");
    if (!list) return;

    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-item__btn");
      if (!btn) return;
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      const expanded = btn.getAttribute("aria-expanded") === "true";

      /* close others */
      $$(".faq-item__btn", list).forEach((other) => {
        if (other === btn) return;
        if (other.getAttribute("aria-expanded") === "true") {
          other.setAttribute("aria-expanded", "false");
          const p = document.getElementById(other.getAttribute("aria-controls"));
          if (p) { p.classList.remove("is-open"); window.setTimeout(() => { p.hidden = true; }, 380); }
        }
      });

      btn.setAttribute("aria-expanded", String(!expanded));
      if (!panel) return;
      if (!expanded) {
        panel.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add("is-open")));
      } else {
        panel.classList.remove("is-open");
        window.setTimeout(() => { panel.hidden = true; }, 380);
      }
    });
  }

  /* ==========================================================================
     6. GALLERY LIGHTBOX
     ========================================================================== */
  function initLightbox() {
    const box = $("#lightbox");
    const grid = $("#gallery-grid");
    if (!box || !grid || !gallery.length) return;

    const img = $("#lightbox-img");
    const caption = $("#lightbox-caption");
    let index = 0;
    let lastTrigger = null;

    function show(i) {
      const item = gallery[(i + gallery.length) % gallery.length];
      index = (i + gallery.length) % gallery.length;
      img.src = item.src;
      img.alt = item.alt;
      caption.textContent = `${item.caption} — ${index + 1}/${gallery.length}`;
    }
    function open(i, trigger) {
      lastTrigger = trigger || null;
      show(i);
      box.hidden = false;
      document.body.classList.add("lightbox-open");
      $(".lightbox__btn--close", box).focus({ preventScroll: true });
    }
    function close() {
      box.hidden = true;
      document.body.classList.remove("lightbox-open");
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    }

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lightbox-open]");
      if (btn) open(Number(btn.dataset.index), btn);
    });
    box.addEventListener("click", (e) => {
      if (e.target.closest("[data-lightbox-close]")) close();
      if (e.target.closest("[data-lightbox-prev]")) show(index - 1);
      if (e.target.closest("[data-lightbox-next]")) show(index + 1);
    });
    document.addEventListener("keydown", (e) => {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "Tab") {
        const focusables = $$("button", box);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ==========================================================================
     7. CONTACT FORM VALIDATION (client-side demo)
     ========================================================================== */
  function initForm() {
    const form = $("#contact-form");
    const success = $("#contact-success");
    if (!form || !success) return;

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const PHONE_RE = /^[+0-9][0-9 ()-]{6,18}$/;

    const validators = {
      name: (v) => v.trim().length >= 2 || "name",
      email: (v) => EMAIL_RE.test(v.trim()) || "email",
      phone: (v) => v.trim() === "" || PHONE_RE.test(v.trim()) || "phone",
      message: (v) => v.trim().length >= 10 || "message"
    };

    function validateField(input) {
      const rule = validators[input.name];
      if (!rule) return true;
      const result = rule(input.value);
      const errorEl = document.getElementById(`${input.id}-error`);
      if (result === true) {
        input.setAttribute("aria-invalid", "false");
        if (errorEl) errorEl.hidden = true;
        return true;
      }
      input.setAttribute("aria-invalid", "true");
      if (errorEl) errorEl.hidden = false;
      return false;
    }

    form.addEventListener("blur", (e) => {
      if (e.target.matches("input, textarea")) validateField(e.target);
    }, true);

    form.addEventListener("input", (e) => {
      if (e.target.getAttribute("aria-invalid") === "true") validateField(e.target);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fields = $$("input, textarea", form);
      let firstInvalid = null;
      fields.forEach((input) => {
        if (!validateField(input) && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      /* Demo success state — connect a real form service / backend to deliver. */
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
    });

    const resetBtn = $("#contact-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        form.hidden = false;
        success.hidden = true;
        $$("input, textarea", form).forEach((input) => input.setAttribute("aria-invalid", "false"));
        $("#f-name").focus();
      });
    }
  }

  /* ==========================================================================
     8. LEGAL MODALS (placeholder policies)
     ========================================================================== */
  function initModals() {
    const modal = $("#modal");
    if (!modal) return;

    const title = $("#modal-title");
    const body = $("#modal-body");
    let lastTrigger = null;

    const CONTENT = {
      privacy: {
        title: "Privacy Policy",
        html: `
          <p><strong>Placeholder content.</strong> Replace this text with the salon&rsquo;s real Privacy Policy before going live.</p>
          <p>As shipped, this demonstration template collects, stores and shares no personal data: the contact form validates in the browser only, and no analytics or advertising scripts are included.</p>
          <p>Once a form service, booking provider or analytics tool is connected, update this policy to cover what is collected, why, and who to contact.</p>`
      },
      terms: {
        title: "Terms &amp; Conditions",
        html: `
          <p><strong>Placeholder content.</strong> Replace this text with the salon&rsquo;s real Terms &amp; Conditions before going live.</p>
          <p>Typical areas to cover: how appointments are booked and cancelled, deposit and no-show policies, vaccination requirements, handling of dogs that are anxious or elderly, and liability.</p>`
      }
    };

    function open(type, trigger) {
      const content = CONTENT[type];
      if (!content) return;
      lastTrigger = trigger || null;
      title.innerHTML = content.title;
      body.innerHTML = content.html;
      modal.hidden = false;
      document.body.classList.add("modal-open");
      $(".modal__panel", modal).focus({ preventScroll: true });
    }
    function close() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    }

    document.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-modal-open]");
      if (openBtn) { open(openBtn.dataset.modalOpen, openBtn); return; }
      if (!modal.hidden && (e.target.closest("[data-modal-close]") || e.target === modal)) close();
    });
    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const focusables = $$("button, a, [tabindex]:not([tabindex='-1'])", modal).filter((el) => !el.hidden);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ==========================================================================
     9. BACK TO TOP
     ========================================================================== */
  function initToTop() {
    const btn = $("#to-top");
    if (!btn) return;
    const toggleVisibility = () => { btn.hidden = window.scrollY < 700; };
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      $("#top") && $("#top").setAttribute("tabindex", "-1");
      document.querySelector(".nav__brand").focus({ preventScroll: true });
    });
  }

  /* ==========================================================================
     BOOT
     ========================================================================== */
  applyConfig();
  renderContent();
  initNav();
  initCarousel();
  initFaq();
  initLightbox();
  initForm();
  initModals();
  initToTop();
})();
