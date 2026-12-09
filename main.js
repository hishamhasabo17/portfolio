/* Hisham Hasabo — portfolio behaviour
   Theme toggle, scroll reveal, active section, copy email. No dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  var toggle = document.querySelector('.theme-toggle');
  var STORE = 'hh-theme';

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (toggle) {
      var dark = theme === 'dark';
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#12110f' : '#f7f4ee');
    if (persist) {
      try { localStorage.setItem(STORE, theme); } catch (e) {}
    }
  }

  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) {}
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved, false);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark', false);
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------- scroll reveal ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function show(el) { el.classList.add('in'); }

  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- active section in the nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      if (on) { a.setAttribute('aria-current', 'true'); }
      else { a.removeAttribute('aria-current'); }
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var seen = new Map();
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0); });
      var best = null, bestRatio = 0;
      seen.forEach(function (ratio, id) {
        if (ratio > bestRatio) { bestRatio = ratio; best = id; }
      });
      if (best) setActive(best);
    }, { threshold: [0.15, 0.5, 0.9], rootMargin: '-20% 0px -50% 0px' });
    sections.forEach(function (s) { navIo.observe(s); });
  }

  /* ---------- copy email ---------- */
  var copy = document.querySelector('.copy');
  var note = document.querySelector('.copy-note');

  if (copy) {
    copy.addEventListener('click', function () {
      var value = copy.getAttribute('data-copy') || '';
      var done = function () {
        if (note) note.textContent = 'Email copied';
        var old = copy.textContent;
        copy.textContent = 'Copied';
        window.setTimeout(function () { copy.textContent = old; }, 1800);
      };
      var fail = function () {
        if (note) note.textContent = 'Copy failed. The address is hishamhasabo17@gmail.com';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, fail);
      } else {
        var ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy') ? done() : fail(); }
        catch (e) { fail(); }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
