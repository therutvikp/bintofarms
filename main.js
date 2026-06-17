/* ===========================================================
   BINTO FARMS - main.js
   Mobile nav, sticky header elevation, scroll reveals,
   count-up figures, contact + newsletter validation.
   Terminal-calm: transform + opacity only, no bounce.
   =========================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
        }
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- Header elevation on scroll ---------- */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add("is-stuck");
      else header.classList.remove("is-stuck");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveals (staggered) ---------- */
  var revealables = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute("data-delay") || "0", 10);
        setTimeout(function () { el.classList.add("is-in"); }, delay);
        obs.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    revealables.forEach(function (el, i) {
      if (!el.hasAttribute("data-delay")) {
        var group = el.closest("[data-stagger]");
        if (group) {
          var sibs = Array.prototype.slice.call(group.querySelectorAll(".reveal"));
          el.setAttribute("data-delay", String((sibs.indexOf(el) % 8) * 55));
        }
      }
      io.observe(el);
    });
  }

  /* ---------- Count-up figures ---------- */
  function formatNumber(n, decimals) {
    if (decimals > 0) return n.toFixed(decimals);
    return Math.round(n).toLocaleString("en-US");
  }

  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;

    if (reduceMotion) {
      el.textContent = prefix + formatNumber(target, decimals) + suffix;
      return;
    }

    var duration = 1400;
    var start = null;

    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      // ease-out cubic, no overshoot
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + formatNumber(target * eased, decimals) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = prefix + formatNumber(target, decimals) + suffix;
    }
    requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(countUp);
    } else {
      var cio = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            countUp(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (c) { cio.observe(c); });
    }
  }

  /* ---------- Validation helpers ---------- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var phoneRe = /^[\d\s().+-]{7,}$/;

  function setError(field, message) {
    var wrap = field.closest(".form-field");
    if (!wrap) return;
    wrap.classList.add("has-error");
    field.setAttribute("aria-invalid", "true");
    var msg = wrap.querySelector(".field-msg");
    if (msg) msg.textContent = message;
  }
  function clearError(field) {
    var wrap = field.closest(".form-field");
    if (!wrap) return;
    wrap.classList.remove("has-error");
    field.removeAttribute("aria-invalid");
    var msg = wrap.querySelector(".field-msg");
    if (msg) msg.textContent = "";
  }

  /* ---------- Contact form ---------- */
  var contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    var fields = contactForm.querySelectorAll("input, select, textarea");
    fields.forEach(function (f) {
      f.addEventListener("input", function () { clearError(f); });
      f.addEventListener("change", function () { clearError(f); });
    });

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      var firstInvalid = null;

      function fail(field, msg) {
        setError(field, msg);
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }

      var name = contactForm.elements["name"];
      var business = contactForm.elements["business"];
      var email = contactForm.elements["email"];
      var phone = contactForm.elements["phone"];
      var role = contactForm.elements["role"];
      var details = contactForm.elements["details"];

      if (!name.value.trim()) fail(name, "Tell us who to address the quote to.");
      if (!business.value.trim()) fail(business, "Add your business or organization name.");
      if (!email.value.trim()) fail(email, "We need an email to send pricing.");
      else if (!emailRe.test(email.value.trim())) fail(email, "Check the email format, like name@company.com.");
      if (phone.value.trim() && !phoneRe.test(phone.value.trim())) fail(phone, "Use digits, spaces or dashes only.");
      if (!role.value) fail(role, "Pick the option that fits your business.");
      if (!details.value.trim()) fail(details, "Describe the products and volumes you need.");
      else if (details.value.trim().length < 12) fail(details, "Add a little more detail so we can price it well.");

      var status = contactForm.querySelector(".form-status");
      if (!valid) {
        if (status) status.classList.remove("is-visible");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (status) {
        status.innerHTML = "<strong>Request received.</strong> A Binto buyer will reply within one business day with a price sheet for " + escapeHtml(business.value.trim()) + ".";
        status.classList.add("is-visible");
        status.setAttribute("role", "status");
      }
      contactForm.reset();
      if (status) status.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Newsletter / price-sheet signup ---------- */
  var signupForms = document.querySelectorAll("[data-signup]");
  signupForms.forEach(function (form) {
    var input = form.querySelector("input[type='email']");
    var msg = form.querySelector(".signup__msg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input.value.trim();
      if (!value) {
        if (msg) { msg.textContent = "Enter an email to get the weekly sheet."; msg.className = "signup__msg is-error"; }
        input.focus();
        return;
      }
      if (!emailRe.test(value)) {
        if (msg) { msg.textContent = "That email does not look right. Try again."; msg.className = "signup__msg is-error"; }
        input.focus();
        return;
      }
      if (msg) { msg.textContent = "You are on the list. The next price sheet goes out Monday."; msg.className = "signup__msg is-ok"; }
      form.reset();
    });
    input.addEventListener("input", function () {
      if (msg && msg.classList.contains("is-error")) { msg.textContent = ""; msg.className = "signup__msg"; }
    });
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
