// =========================================================
// Wait for the full HTML to be parsed before touching the DOM.
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;

  // =========================================================
  // 1. FOOTER YEAR
  // Compute it once so it never goes stale each January.
  // Works on every page, whether the span uses #year or [data-year].
  // =========================================================
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll("#year, [data-year]").forEach((el) => {
    el.textContent = currentYear;
  });

  // =========================================================
  // 2. THEME TOGGLE (LIGHT / DARK)
  // - The inline <script> in <head> already set data-theme before
  //   first paint so there is no bright flash on reload.
  // - If the user picks a theme, we remember it in localStorage.
  // - If they never pick one, we keep following their device setting
  //   (prefers-color-scheme), even when it changes while the tab is open.
  // =========================================================
  const THEME_KEY = "theme";
  const themeToggles = document.querySelectorAll(".theme-toggle");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const getSavedTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch (e) {
      return null;
    }
  };

  const applyTheme = (theme, persist) => {
    const next = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", next);

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", next === "dark" ? "#0f1115" : "#fafaf8");
    }

    themeToggles.forEach((btn) => {
      const isDark = next === "dark";
      const label = isDark ? "Switch to light mode" : "Switch to dark mode";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        // Storage can be disabled in private browsing; theme still switches for this visit.
      }
    }
  };

  applyTheme(root.getAttribute("data-theme") || "light", false);

  themeToggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  });

  // Follow OS theme changes only when the user has no manual override saved.
  const onSystemThemeChange = (event) => {
    if (!getSavedTheme()) {
      applyTheme(event.matches ? "dark" : "light", false);
    }
  };
  if (typeof systemDark.addEventListener === "function") {
    systemDark.addEventListener("change", onSystemThemeChange);
  }

  // Keep open tabs of the site on the same theme.
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_KEY) {
      applyTheme(event.newValue || (systemDark.matches ? "dark" : "light"), false);
    }
  });

  // =========================================================
  // 3. PROJECT FILTERS (projects.html)
  // Progressive enhancement: every card is visible in the HTML,
  // and JavaScript only hides cards when a filter is clicked.
  // =========================================================
  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll(".project-card[data-category]");
  const filterStatus = document.querySelector("[data-filter-status]");

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-filter") || "all";
        let visibleCount = 0;

        projectCards.forEach((card) => {
          const categories = (card.getAttribute("data-category") || "").split(/\s+/);
          const matches = selected === "all" || categories.includes(selected);
          card.hidden = !matches;
          if (matches) visibleCount += 1;
        });

        filterButtons.forEach((other) => {
          other.setAttribute("aria-pressed", String(other === btn));
        });

        if (filterStatus) {
          filterStatus.textContent = `Showing ${visibleCount} of ${projectCards.length} projects`;
        }
      });
    });
  }

  // =========================================================
  // 4. COPY EMAIL BUTTON
  // Uses the Clipboard API with an older execCommand fallback,
  // and gives both visual and screen-reader feedback.
  // =========================================================
  const copyButtons = document.querySelectorAll(".copy-email-btn[data-email]");
  const copyTimers = new WeakMap();

  copyButtons.forEach((btn) => {
    const defaultLabel = btn.textContent;
    const statusEl = btn.parentElement
      ? btn.parentElement.querySelector(".copy-status")
      : null;

    const fallbackCopy = (text) => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-9999px";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(area);
      return ok;
    };

    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email");
      if (!email) return;

      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (e) {
          copied = false;
        }
      }
      if (!copied) {
        copied = fallbackCopy(email);
      }

      if (copyTimers.has(btn)) clearTimeout(copyTimers.get(btn));

      if (copied) {
        btn.textContent = "Copied!";
        if (statusEl) statusEl.textContent = "Email address copied to clipboard.";
      } else {
        btn.textContent = "Copy failed";
        if (statusEl) {
          statusEl.textContent = `Could not copy automatically. The email address is ${email}.`;
        }
      }

      copyTimers.set(
        btn,
        setTimeout(() => {
          btn.textContent = defaultLabel;
        }, 2200),
      );
    });
  });

  // =========================================================
  // 5. BACK TO TOP BUTTON
  // Sits at bottom-left (away from the WhatsApp button on the right)
  // and only becomes focusable while visible on screen.
  // =========================================================
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    let shown = false;
    const updateVisibility = () => {
      const shouldShow = window.scrollY > 500;
      if (shouldShow === shown) return;
      shown = shouldShow;
      backToTop.classList.toggle("is-visible", shown);
      backToTop.tabIndex = shown ? 0 : -1;
      backToTop.setAttribute("aria-hidden", String(!shown));
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });

    backToTop.addEventListener("click", () => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  // =========================================================
  // 6. CONTACT FORM (EmailJS)
  // sendForm() matches each input's `name` attribute to the
  // {{name}}, {{email}} and {{message}} variables in your
  // EmailJS template. Only runs on pages with the form.
  // =========================================================
  const EMAILJS_PUBLIC_KEY = "9wXWStrMjdBQ0iXi7";
  const EMAILJS_SERVICE_ID = "service_bcqsi92";
  const EMAILJS_TEMPLATE_ID = "template_cilv5g2";
  const DIRECT_EMAIL = "oyenpemisamuelolamide@gmail.com";

  // Initialize only if the CDN script actually loaded, and never let a
  // throwing SDK init stop the rest of this script from attaching.
  const initEmailJs = () => {
    if (window.emailjs && typeof window.emailjs.init === "function") {
      try {
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
      } catch (error) {
        // sendForm below also receives publicKey directly as a fallback.
      }
    }
  };
  initEmailJs();

  const contactForm = document.querySelector(".contact-form");

  if (contactForm) {
    // Create one feedback element and reuse it, instead of
    // creating a new one on every submit attempt.
    const feedback = document.createElement("p");
    feedback.className = "form-feedback";
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    contactForm.appendChild(feedback);

    const setFeedbackText = (text, isError) => {
      feedback.textContent = text;
      feedback.classList.toggle("error", isError);
      feedback.classList.toggle("success", !isError);
    };

    const showSendError = () => {
      // Build the direct-email link with DOM nodes (no innerHTML).
      feedback.textContent = "Something went wrong sending your message. Please try again or email ";
      const emailLink = document.createElement("a");
      emailLink.href = `mailto:${DIRECT_EMAIL}`;
      emailLink.textContent = DIRECT_EMAIL;
      feedback.appendChild(emailLink);
      feedback.appendChild(document.createTextNode(" directly."));
      feedback.classList.remove("success");
      feedback.classList.add("error");
    };

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault(); // stop the browser's default page reload

      const nameInput = contactForm.querySelector('input[name="name"]');
      const emailInput = contactForm.querySelector('input[name="email"]');
      const messageInput = contactForm.querySelector('textarea[name="message"]');
      const submitBtn = contactForm.querySelector(".btn-submit");

      if (!nameInput || !emailInput || !messageInput || !submitBtn) {
        showSendError();
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      if (!name || !message) {
        setFeedbackText("Please fill in every field before sending.", true);
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        setFeedbackText("That email address doesn't look right.", true);
        return;
      }

      // Bail out cleanly before disabling the button if the EmailJS
      // script never loaded or the form fields are missing.
      if (!window.emailjs || typeof window.emailjs.sendForm !== "function") {
        showSendError();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      try {
        initEmailJs(); // covers the case where the CDN script loaded late
        await window.emailjs.sendForm(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          contactForm,
          { publicKey: EMAILJS_PUBLIC_KEY },
        );
        setFeedbackText(`Thanks, ${name}! Your message has been sent.`, false);
        contactForm.reset();
      } catch (error) {
        showSendError();
      } finally {
        // Always re-enable the button, on success, rejection or throw.
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      }
    });
  }
});
