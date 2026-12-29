// =========================================================
// Wait for the full HTML to be parsed before touching the DOM.
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  // =========================================================
  // 1. FOOTER YEAR
  // Compute it once so it never goes stale each January.
  // =========================================================
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // =========================================================
  // 2. CONTACT FORM (EmailJS)
  // sendForm() matches each input's `name` attribute to the
  // {{name}}, {{email}} and {{message}} variables in your
  // EmailJS template.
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
