/* ==========================================================================
   CodeAlpha_Portfolio — Interactive Behavior
   Pure Vanilla JavaScript (ES6+), No external frameworks, No eval()
   ========================================================================== */

(() => {
  "use strict";

  /* ==================== PORTFOLIO CONFIGURATION ==================== */
  const PORTFOLIO_CONFIG = {
    // Intentionally empty: no public email address is configured.
    recipientEmail: "",

    // Keep false until a real resume.pdf file is added alongside index.html.
    hasResumeFile: false,
    resumeFilePath: "resume.pdf"
  };

  /* ==================== DOM REFERENCES ==================== */
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main > section[id]"));
  const revealElements = Array.from(document.querySelectorAll(".reveal"));

  const backToTopFooterBtn = document.getElementById("back-to-top-footer");
  const floatingTopBtn = document.getElementById("floating-top-btn");

  const resumeBtn = document.getElementById("resume-download-btn");
  const resumeBtnLabel = document.getElementById("resume-btn-label");
  const resumeBadge = document.getElementById("resume-file-badge");
  const resumeFeedback = document.getElementById("resume-feedback");

  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const siteToast = document.getElementById("site-toast");
  const currentYearEl = document.getElementById("current-year");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let toastTimer = null;

  /* ==================== UTILITIES ==================== */
  function showToast(message) {
    if (!siteToast) return;
    siteToast.textContent = message;
    siteToast.hidden = false;

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }

    toastTimer = window.setTimeout(() => {
      siteToast.hidden = true;
    }, 3600);
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  function hasConfiguredEmail(email) {
    return Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()));
  }

  /* ==================== FOOTER YEAR ==================== */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ==================== MOBILE NAVIGATION ==================== */
  function setMobileMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("is-open", isOpen);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!currentlyOpen);
    });

    // Close menu after clicking any navigation link
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMobileMenuOpen(false);
      });
    });

    // Close menu on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMobileMenuOpen(false);
        navToggle.focus();
      }
    });

    // Close menu when clicking outside header
    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("is-open") &&
        header &&
        !header.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    });

    // Reset mobile menu state if resized to desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && navMenu.classList.contains("is-open")) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* ==================== HEADER & BACK-TO-TOP SCROLL STATE ==================== */
  function updateScrollUI() {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 16);
    }

    if (floatingTopBtn) {
      floatingTopBtn.classList.toggle("is-visible", scrollY > 380);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopFooterBtn) {
    backToTopFooterBtn.addEventListener("click", scrollToTop);
  }

  if (floatingTopBtn) {
    floatingTopBtn.addEventListener("click", scrollToTop);
  }

  /* ==================== ACTIVE NAVBAR SECTION DETECTION ==================== */
  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === sectionId;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Ensure bottom section activates when scrolled to the very bottom
  window.addEventListener(
    "scroll",
    () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom && sections.length > 0) {
        setActiveNavLink(sections[sections.length - 1].id);
      } else if (window.scrollY < 40 && sections.length > 0) {
        setActiveNavLink(sections[0].id);
      }
    },
    { passive: true }
  );

  /* ==================== SCROLL REVEAL ANIMATIONS ==================== */
  function markRevealed(el, observer) {
    if (!el || el.classList.contains("is-visible")) return;
    const delay = Number(el.dataset.delay || 0);
    el.style.transitionDelay = `${delay}ms`;
    el.classList.add("is-visible");
    if (observer) observer.unobserve(el);
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          markRevealed(entry.target, observer);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    // Fallback: reveal any elements skipped above the viewport during rapid jumps
    const revealPassedElements = () => {
      const viewportBottom = window.innerHeight || document.documentElement.clientHeight;
      revealElements.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportBottom - 20) {
          markRevealed(el, revealObserver);
        }
      });
    };

    window.addEventListener("scroll", revealPassedElements, { passive: true });
    revealPassedElements();
  }

  /* ==================== UNPUBLISHED LINKS HANDLER ==================== */
  const placeholderLinks = Array.from(document.querySelectorAll("[data-placeholder-link]"));

  placeholderLinks.forEach((link) => {
    const href = (link.getAttribute("href") || "").trim();

    // If a real external URL was added, open safely in a new tab
    if (href && href !== "#" && /^https?:\/\//i.test(href)) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
      return;
    }

    link.addEventListener("click", (event) => {
      const currentHref = (link.getAttribute("href") || "").trim();
      if (!currentHref || currentHref === "#") {
        event.preventDefault();
        const label = link.dataset.placeholderLink || "This link";
        showToast(`${label} has not been published yet.`);
      }
    });
  });

  /* ==================== RESUME BUTTON BEHAVIOR ==================== */
  function syncResumeState() {
    if (!resumeBtn) return;

    if (PORTFOLIO_CONFIG.hasResumeFile) {
      resumeBtn.setAttribute("href", PORTFOLIO_CONFIG.resumeFilePath);
      resumeBtn.setAttribute("download", PORTFOLIO_CONFIG.resumeFilePath);
      resumeBtn.removeAttribute("data-resume-placeholder");
      if (resumeBtnLabel) resumeBtnLabel.textContent = "Download Resume (PDF)";
      if (resumeBadge) {
        resumeBadge.textContent = "PDF Ready";
        resumeBadge.classList.add("is-ready");
      }
    } else {
      resumeBtn.setAttribute("href", "#resume");
      resumeBtn.removeAttribute("download");
      resumeBtn.setAttribute("data-resume-placeholder", "true");
      if (resumeBtnLabel) resumeBtnLabel.textContent = "Resume Unavailable";
      if (resumeBadge) {
        resumeBadge.textContent = "Unavailable";
        resumeBadge.classList.remove("is-ready");
      }
    }
  }

  if (resumeBtn) {
    syncResumeState();

    resumeBtn.addEventListener("click", (event) => {
      if (!PORTFOLIO_CONFIG.hasResumeFile) {
        event.preventDefault();
        if (resumeFeedback) {
          resumeFeedback.textContent =
            "A downloadable PDF resume is not currently available.";
        }
        showToast("Resume PDF is not available yet.");
      } else if (resumeFeedback) {
        resumeFeedback.textContent = "Starting download of resume.pdf...";
      }
    });
  }

  /* ==================== CONTACT FORM VALIDATION ==================== */
  if (contactForm) {
    const fields = {
      name: {
        input: document.getElementById("contact-name"),
        error: document.getElementById("error-name"),
        validate(value) {
          if (!value) return "Please enter your name.";
          if (value.length < 2) return "Name must be at least 2 characters.";
          return "";
        }
      },
      email: {
        input: document.getElementById("contact-email"),
        error: document.getElementById("error-email"),
        validate(value) {
          if (!value) return "Please enter your email address.";
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          if (!emailPattern.test(value)) return "Please enter a valid email address.";
          return "";
        }
      },
      subject: {
        input: document.getElementById("contact-subject"),
        error: document.getElementById("error-subject"),
        validate(value) {
          if (!value) return "Please enter a subject.";
          if (value.length < 2) return "Subject must be at least 2 characters.";
          return "";
        }
      },
      message: {
        input: document.getElementById("contact-message"),
        error: document.getElementById("error-message"),
        validate(value) {
          if (!value) return "Please write a message.";
          if (value.length < 10) return "Message should be at least 10 characters long.";
          return "";
        }
      }
    };

    function setFieldError(fieldObj, message) {
      if (!fieldObj || !fieldObj.input || !fieldObj.error) return;
      const wrapper = fieldObj.input.closest(".form-field");
      fieldObj.error.textContent = message;
      if (wrapper) {
        wrapper.classList.toggle("has-error", Boolean(message));
      }
      fieldObj.input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function setFormStatus(type, message) {
      if (!formStatus) return;
      formStatus.hidden = false;
      formStatus.className = `form-status ${type === "error" ? "is-error" : "is-success"}`;
      formStatus.textContent = message;
    }

    // Re-validate individual fields as the user types once an error was shown
    Object.values(fields).forEach((fieldObj) => {
      if (!fieldObj.input) return;
      fieldObj.input.addEventListener("input", () => {
        const wrapper = fieldObj.input.closest(".form-field");
        if (wrapper && wrapper.classList.contains("has-error")) {
          const errorMessage = fieldObj.validate(fieldObj.input.value.trim());
          setFieldError(fieldObj, errorMessage);
        }
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalidInput = null;
      let isFormValid = true;

      Object.values(fields).forEach((fieldObj) => {
        const value = fieldObj.input ? fieldObj.input.value.trim() : "";
        const errorMessage = fieldObj.validate(value);
        setFieldError(fieldObj, errorMessage);

        if (errorMessage) {
          isFormValid = false;
          if (!firstInvalidInput) {
            firstInvalidInput = fieldObj.input;
          }
        }
      });

      if (!isFormValid) {
        setFormStatus("error", "Please fix the highlighted fields before sending your message.");
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      const senderName = fields.name.input.value.trim();
      const senderEmail = fields.email.input.value.trim();
      const subject = fields.subject.input.value.trim();
      const messageBody = fields.message.input.value.trim();

      if (!hasConfiguredEmail(PORTFOLIO_CONFIG.recipientEmail)) {
        setFormStatus(
          "success",
          "Form validation passed! Direct email delivery is not enabled on this static portfolio yet."
        );
        return;
      }

      const mailtoSubject = encodeURIComponent(`[Portfolio] ${subject}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${messageBody}`
      );
      const mailtoUrl = `mailto:${PORTFOLIO_CONFIG.recipientEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

      setFormStatus(
        "success",
        `Your message is ready—opening your email client to send to ${PORTFOLIO_CONFIG.recipientEmail}.`
      );

      window.location.href = mailtoUrl;
      contactForm.reset();
    });
  }
})();
