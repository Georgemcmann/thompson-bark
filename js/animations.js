/* ==========================================================================
   Thompson Bark — animations.js
   Scroll-triggered reveals (IntersectionObserver), staggered card delays,
   animated counters, gentle parallax and floating decoration timing.
   All effects are skipped or simplified under prefers-reduced-motion.
   ========================================================================== */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Scroll reveals ---------------- */
  const staggerContainers = document.querySelectorAll("[data-reveal-stagger]");

  // Stagger FIRST: children inherit data-reveal behaviour and get an incremental delay
  staggerContainers.forEach((container) => {
    Array.from(container.children).forEach((child, i) => {
      if (!child.hasAttribute("data-reveal")) child.setAttribute("data-reveal", "");
      child.style.setProperty("--reveal-delay", `${Math.min(i * 90, 620)}ms`);
    });
  });

  // THEN collect every reveal target (including the freshly tagged children)
  const revealEls = document.querySelectorAll("[data-reveal]");

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------------- Animated counters ---------------- */
  const counters = document.querySelectorAll(".counter[data-target]");

  function runCounter(el) {
    const target = Number(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || "";
    const decimals = Number(el.dataset.decimals) || 0;
    const valueEl = el.querySelector(".counter__value");
    if (!valueEl) return;

    if (reducedMotion) {
      valueEl.textContent = target.toLocaleString() + suffix;
      return;
    }

    const duration = 1600;
    const start = performance.now();
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = easeOut(progress);
      const current = target * eased;
      valueEl.textContent = (decimals
        ? current.toFixed(decimals)
        : Math.round(current).toLocaleString()) + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        valueEl.classList.add("count-done");
      }
    }
    requestAnimationFrame(tick);
  }

  if (counters.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach(runCounter);
    } else {
      const counterIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach((el) => counterIO.observe(el));
    }
  }

  /* ---------------- Gentle parallax on hero/about imagery ---------------- */
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (parallaxEls.length && !reducedMotion && finePointer) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > vh + 80) return;
        const factor = parseFloat(el.dataset.parallax) || 0.1;
        const offset = (rect.top + rect.height / 2 - vh / 2) * -factor;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------------- Float decoration timing (staggered) ---------------- */
  document.querySelectorAll("[data-float]").forEach((el, i) => {
    if (reducedMotion) return;
    el.style.animationDelay = `${(i % 4) * 0.7}s`;
  });
})();
