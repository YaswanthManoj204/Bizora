/**
 * Bizora Capital — Frontend Interactions & Form Validation
 */
(function () {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  // 1. Dynamic copyright year
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky header elevation on scroll
  var header = document.getElementById('site-header');
  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // 3. Accessible mobile navigation menu
  var navToggle = document.getElementById('nav-toggle');
  var navMenu = document.getElementById('primary-nav');

  function closeMobileMenu() {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('is-open');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navMenu.classList.toggle('is-open', !expanded);
    });

    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 992) {
          closeMobileMenu();
        }
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMobileMenu();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 992 && navMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  // 4. Active navigation link tracking on scroll
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav-link-item');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var targetId = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            var isMatch = link.getAttribute('href') === '#' + targetId;
            link.classList.toggle('is-active', isMatch);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  // 5. Restrained scroll reveal
  var revealElements = document.querySelectorAll('[data-reveal]');
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // 6. Frontend Enquiry Form Validation (honest static-site handling)
  var form = document.getElementById('enquiry-form');
  var statusBox = document.getElementById('form-status');

  if (form) {
    var fields = {
      fullName: {
        el: document.getElementById('fullName'),
        err: document.getElementById('fullNameError'),
        validate: function (val) {
          if (!val.trim()) return 'Please enter your full name.';
          if (val.trim().length < 2) return 'Please enter at least 2 characters.';
          return '';
        }
      },
      email: {
        el: document.getElementById('email'),
        err: document.getElementById('emailError'),
        validate: function (val) {
          if (!val.trim()) return 'Please enter your email address.';
          var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(val.trim())) return 'Please enter a valid email address.';
          return '';
        }
      },
      phone: {
        el: document.getElementById('phone'),
        err: document.getElementById('phoneError'),
        validate: function (val) {
          if (!val.trim()) return '';
          var phonePattern = /^[+\d\s().-]{7,20}$/;
          if (!phonePattern.test(val.trim())) return 'Please enter a valid phone number.';
          return '';
        }
      },
      service: {
        el: document.getElementById('service'),
        err: document.getElementById('serviceError'),
        validate: function (val) {
          if (!val) return 'Please select a service area.';
          return '';
        }
      },
      message: {
        el: document.getElementById('message'),
        err: document.getElementById('messageError'),
        validate: function (val) {
          if (!val.trim()) return 'Please enter a brief message about your enquiry.';
          if (val.trim().length < 10) return 'Please provide at least 10 characters.';
          return '';
        }
      }
    };

    function validateField(key) {
      var field = fields[key];
      if (!field || !field.el) return true;
      var msg = field.validate(field.el.value);
      field.err.textContent = msg;
      field.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      if (!field.el) return;
      field.el.addEventListener('blur', function () {
        validateField(key);
      });
      field.el.addEventListener('input', function () {
        if (field.el.getAttribute('aria-invalid') === 'true') {
          validateField(key);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstInvalid = null;
      var isAllValid = true;

      Object.keys(fields).forEach(function (key) {
        var valid = validateField(key);
        if (!valid) {
          isAllValid = false;
          if (!firstInvalid) {
            firstInvalid = fields[key].el;
          }
        }
      });

      if (!isAllValid) {
        if (statusBox) {
          statusBox.hidden = true;
        }
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      if (statusBox) {
        statusBox.textContent =
          'Form validation succeeded. Because this is a static frontend website, no enquiry has been transmitted — please connect a backend form handler or email service before going live.';
        statusBox.hidden = false;
      }
    });
  }
})();
