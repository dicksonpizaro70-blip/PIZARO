(function () {
  const THEME_KEY = "pizaro-theme";
  const doc = document.documentElement;

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  }

  function getSystemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    doc.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
    const btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  const stored = getStoredTheme();
  applyTheme(stored === "dark" || stored === "light" ? stored : getSystemTheme());

  const themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = doc.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    if (!getStoredTheme()) {
      applyTheme(e.matches ? "dark" : "light");
    }
  });

  /* Mobile nav */
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      navMenu.classList.toggle("is-open", !open);
    });
    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      });
    });
  }

  /* Scroll reveal */
  const revealEls = document.querySelectorAll("[data-reveal]");
  const skillFills = document.querySelectorAll(".skill-fill");

  function reveal(el) {
    el.classList.add("is-visible");
  }

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          io.unobserve(entry.target);
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealEls.forEach(function (el) {
      io.observe(el);
    });

    const skillsSection = document.getElementById("skills");
    if (skillsSection) {
      const skillObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            skillFills.forEach(function (bar) {
              bar.classList.add("is-visible");
            });
            skillObserver.disconnect();
          });
        },
        { threshold: 0.15 }
      );
      skillObserver.observe(skillsSection);
    }
  } else {
    revealEls.forEach(reveal);
    skillFills.forEach(function (bar) {
      bar.classList.add("is-visible");
    });
  }

  /* Header: hide on scroll down, show on scroll up */
  const header = document.querySelector(".site-header");
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    if (!header) return;
    const y = window.scrollY;
    if (y < 64) {
      header.setAttribute("data-hidden", "false");
    } else if (y > lastY && y > 120) {
      header.setAttribute("data-hidden", "true");
    } else if (y < lastY) {
      header.setAttribute("data-hidden", "false");
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(onScroll);
    },
    { passive: true }
  );

  /* Contact form: opens mail client (no backend) */
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (form && statusEl) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      statusEl.textContent = "";
      statusEl.className = "form-status";

      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const message = String(fd.get("message") || "").trim();

      if (!name || !email || !message) {
        statusEl.textContent = "Please fill in all fields.";
        statusEl.classList.add("error");
        return;
      }

      const body =
        "From: " + name + " <" + email + ">\r\n\r\n" + message.replace(/\n/g, "\r\n");
      const subject = encodeURIComponent("Portfolio contact from " + name);
      const mailto = "mailto:your.email@example.com?subject=" + subject + "&body=" + encodeURIComponent(body);

      statusEl.textContent = "Opening your email app… If nothing opens, copy: your.email@example.com";
      statusEl.classList.add("success");
      window.location.href = mailto;
    });
  }

  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
