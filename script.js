/* ==========================================================================
   NOVARA STUDIO — SCRIPT
   Sections:
   1. Utilities
   2. Loader
   3. Theme toggle (dark/light, persisted)
   4. Sticky nav + mobile menu
   5. Smooth scroll (anchor offset for sticky nav)
   6. Ripple button effect
   7. Scroll-reveal (IntersectionObserver)
   8. Stats counter
   9. Gallery filter
   10. FAQ accordion
   11. Contact form validation
   12. Newsletter form
   13. Scroll-to-top button
   14. Misc (footer year)
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ---------- 1. UTILITIES ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- 2. LOADER ---------- */
  const loader = $("#loader");
  document.body.classList.add("is-loading");

  let loaderHidden = false;
  const hideLoader = () => {
    if (loaderHidden) return;
    loaderHidden = true;
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  };

  window.addEventListener("load", () => {
    // Small delay so the loader animation reads intentionally rather than flashing.
    setTimeout(hideLoader, prefersReducedMotion ? 0 : 500);
  });

  // Safety net: if the 'load' event is ever delayed (slow/blocked external
  // font request, dev-server quirks, etc.) the loader still disappears
  // instead of spinning forever.
  setTimeout(hideLoader, 2500);

  /* ---------- 3. THEME TOGGLE ---------- */
  const root = document.documentElement;
  const themeToggle = $("#themeToggle");
  const STORAGE_KEY = "novara-theme";

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    themeToggle.setAttribute("aria-pressed", String(theme === "light"));
    themeToggle.setAttribute(
      "aria-label",
      theme === "light" ? "Switch to dark mode" : "Switch to light mode",
    );
  };

  const savedTheme = localStorage.getItem(STORAGE_KEY);
  const systemPrefersLight = window.matchMedia(
    "(prefers-color-scheme: light)",
  ).matches;
  applyTheme(savedTheme || (systemPrefersLight ? "light" : "dark"));

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });

  /* ---------- 4. STICKY NAV + MOBILE MENU ---------- */
  const nav = $("#nav");
  const navBurger = $("#navBurger");
  const navLinks = $("#navLinks");

  const onScrollNav = () =>
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  navBurger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navBurger.setAttribute("aria-expanded", String(isOpen));
    navBurger.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  // Close mobile menu after a link is tapped.
  $$("a", navLinks).forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navBurger.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- 5. SMOOTH SCROLL WITH STICKY-NAV OFFSET ---------- */
  const NAV_OFFSET = 84;
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top =
        target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  /* ---------- 6. RIPPLE BUTTON EFFECT ---------- */
  $$("[data-ripple]").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(rect.width, rect.height);
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      this.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    });
  });

  /* ---------- 6b. HERO SPOTLIGHT (cursor-follow glow) ---------- */
  const hero = $(".hero");
  if (
    hero &&
    !prefersReducedMotion &&
    window.matchMedia("(hover: hover)").matches
  ) {
    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--mx", `${x}%`);
      hero.style.setProperty("--my", `${y}%`);
    });
  }

  /* ---------- 7. SCROLL-REVEAL ---------- */
  const revealEls = $$(".reveal");
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            // Slight stagger for elements revealed in the same batch (e.g. cards in a grid).
            setTimeout(() => el.classList.add("is-visible"), i * 60);
            revealObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 8. STATS COUNTER ---------- */
  const statNumbers = $$(".stat__num");
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    if (prefersReducedMotion) {
      el.textContent = target + suffix;
    } else {
      requestAnimationFrame(tick);
    }
  };

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 },
  );
  statNumbers.forEach((el) => statsObserver.observe(el));

  /* ---------- 9. GALLERY FILTER ---------- */
  const filterButtons = $$(".filter");
  const galleryItems = $$(".gallery__item");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      const filter = btn.dataset.filter;
      galleryItems.forEach((item) => {
        const match = filter === "all" || item.dataset.cat === filter;
        item.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ---------- 9b. LIGHTBOX ---------- */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxClose = $("#lightboxClose");
  let lastFocused = null;

  const openLightbox = (media) => {
    const img = $("img", media);
    if (!img) return; // no photo loaded for this card yet — nothing to enlarge
    const title =
      media.closest(".gallery__item").querySelector("h3")?.textContent || "";
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title;
    lastFocused = document.activeElement;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lightboxClose.focus();
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastFocused?.focus();
  };

  $$(".gallery__media").forEach((media) => {
    media.addEventListener("click", () => openLightbox(media));
    media.setAttribute("tabindex", "0");
    media.setAttribute("role", "button");
    media.setAttribute("aria-label", "View larger image");
    media.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(media);
      }
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("is-open"))
      closeLightbox();
  });

  /* ---------- 10. FAQ ACCORDION ---------- */
  $$(".accordion__trigger").forEach((trigger) => {
    const panel = trigger
      .closest(".accordion__item")
      .querySelector(".accordion__panel");

    // Initialise heights so the CSS max-height transition has a real value to animate to/from.
    if (trigger.getAttribute("aria-expanded") === "true") {
      panel.style.maxHeight = `${panel.scrollHeight}px`;
    }

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      // Close any other open item for a single-open accordion feel.
      $$(".accordion__trigger").forEach((other) => {
        if (
          other !== trigger &&
          other.getAttribute("aria-expanded") === "true"
        ) {
          other.setAttribute("aria-expanded", "false");
          other
            .closest(".accordion__item")
            .querySelector(".accordion__panel").style.maxHeight = null;
        }
      });

      trigger.setAttribute("aria-expanded", String(!isOpen));
      panel.style.maxHeight = isOpen ? null : `${panel.scrollHeight}px`;
    });
  });

  /* ---------- 11. CONTACT FORM VALIDATION ---------- */
  const contactForm = $("#contactForm");
  const formSuccess = $("#formSuccess");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    $$(
      "input[required], select[required], textarea[required]",
      contactForm,
    ).forEach((field) => {
      const wrapper = field.closest(".field");
      const isValid = field.checkValidity() && field.value.trim() !== "";
      if (wrapper) wrapper.classList.toggle("is-invalid", !isValid);
      if (!isValid) valid = false;
    });

    if (valid) {
      formSuccess.classList.add("is-visible");
      contactForm.reset();
      $$(".field", contactForm).forEach((f) =>
        f.classList.remove("is-invalid"),
      );
      setTimeout(() => formSuccess.classList.remove("is-visible"), 6000);
    } else {
      formSuccess.classList.remove("is-visible");
    }
  });

  // Clear the invalid state on a field as soon as the visitor starts fixing it.
  $$("input, select, textarea", contactForm).forEach((field) => {
    field.addEventListener("input", () =>
      field.closest(".field")?.classList.remove("is-invalid"),
    );
  });

  /* ---------- 12. NEWSLETTER FORM ---------- */
  const newsletterForm = $("#newsletterForm");
  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", newsletterForm);
    const button = $("button", newsletterForm);
    if (!input.checkValidity()) return;
    const original = button.innerHTML;
    button.innerHTML = "✓";
    input.value = "";
    setTimeout(() => {
      button.innerHTML = original;
    }, 2200);
  });

  /* ---------- 13. SCROLL-TO-TOP ---------- */
  const toTop = $("#toTop");
  window.addEventListener(
    "scroll",
    () => {
      toTop.classList.toggle("is-visible", window.scrollY > 600);
    },
    { passive: true },
  );

  toTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });

  /* ---------- 14. MISC ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
