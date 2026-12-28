/* Hisham Hasabo — portfolio behaviour
   Theme, split headings, scroll reveal, counters, nav indicator, header
   progress, card spotlight, copy email. No dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#100f0d' : '#f6f2ea');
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

  /* ---------- split headings into words ---------- */
  function split(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    if (!text) return;
    var words = text.split(' ');
    el.setAttribute('aria-label', text);
    el.classList.add('split');
    var frag = document.createDocumentFragment();
    words.forEach(function (word, i) {
      var outer = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.className = 'wi';
      inner.style.setProperty('--d', (i * 55) + 'ms');
      inner.textContent = word;
      outer.appendChild(inner);
      frag.appendChild(outer);
      if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.textContent = '';
    el.appendChild(frag);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-split]'), split);

  /* ---------- hero entrance ---------- */
  var heroSeen = false;
  function playHero() {
    if (heroSeen) return;
    heroSeen = true;
    document.body.classList.add('is-loaded');
    var h1 = document.querySelector('.hero h1');
    if (h1) h1.classList.add('is-in');
  }
  if (reduce) {
    document.body.classList.add('is-loaded');
    var h1r = document.querySelector('.hero h1');
    if (h1r) h1r.classList.add('is-in');
    heroSeen = true;
  } else {
    window.requestAnimationFrame(function () {
      window.setTimeout(playHero, 60);
    });
  }

  /* ---------- stagger delays ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-stagger]'), function (group) {
    var kids = Array.prototype.slice.call(group.querySelectorAll('[data-rv]'));
    kids.forEach(function (kid, i) {
      kid.style.setProperty('--d', (i * 70) + 'ms');
    });
  });

  /* ---------- counters ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (!isFinite(target)) return;
    if (reduce) { el.textContent = String(target); return; }
    var start = null;
    var dur = 1100;
    function step(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    el.textContent = '0';
    window.requestAnimationFrame(step);
  }

  /* ---------- scroll reveal ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-rv], [data-split]'));

  function show(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    var num = el.querySelector ? el.querySelector('.num[data-count]') : null;
    if (num) countUp(num);
    if (!el.hasAttribute('data-rv')) return; /* split headings keep their markup */
    window.setTimeout(function () {
      if (el.hasAttribute('data-rv')) el.removeAttribute('data-rv');
      el.style.removeProperty('--d');
    }, 1400);
  }

  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) {
      el.classList.add('is-in');
      var num = el.querySelector ? el.querySelector('.num[data-count]') : null;
      if (num) num.textContent = num.getAttribute('data-count');
      el.removeAttribute('data-rv');
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- active section + nav indicator ---------- */
  var nav = document.querySelector('.nav');
  var pill = document.querySelector('.nav-pill');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  var activeLink = null;

  function movePill(link) {
    if (!pill || !nav || !link) return;
    var nb = nav.getBoundingClientRect();
    var lb = link.getBoundingClientRect();
    pill.style.width = lb.width + 'px';
    pill.style.left = (lb.left - nb.left) + 'px';
    pill.style.opacity = '1';
  }

  function setActive(id) {
    activeLink = null;
    navLinks.forEach(function (a) {
      var on = !!id && a.getAttribute('href') === '#' + id;
      if (on) {
        a.setAttribute('aria-current', 'true');
        activeLink = a;
      } else {
        a.removeAttribute('aria-current');
      }
    });
    if (!pill) return;
    if (activeLink) {
      if (!hovered) movePill(activeLink);
    } else if (!hovered) {
      pill.style.opacity = '0';
    }
  }

  /* which section the reading line is inside, top of page = none */
  function spy() {
    var h = document.querySelector('.site-head');
    var line = (h ? h.offsetHeight : 0) + window.innerHeight * 0.3;
    var current = null;
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= line) current = s;
    });
    setActive(current ? current.id : null);
  }

  var hovered = null;
  navLinks.forEach(function (a) {
    a.addEventListener('mouseenter', function () { hovered = a; movePill(a); });
  });
  if (nav) {
    nav.addEventListener('mouseleave', function () {
      hovered = null;
      if (activeLink) movePill(activeLink);
      else if (pill) pill.style.opacity = '0';
    });
  }


  /* ---------- header state + scroll progress ---------- */
  var head = document.querySelector('.site-head');
  var bar = document.querySelector('.head-progress');
  var ticking = false;

  function onScrollFrame() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (head) head.classList.toggle('is-scrolled', y > 8);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(y / max, 1) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    spy();
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () {
    requestTick();
    if (activeLink) movePill(activeLink);
  });
  onScrollFrame();

  /* ---------- card spotlight ---------- */
  if (fine && !reduce) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-spot]'), function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  /* ---------- portrait tilt ---------- */
  var tiltEl = document.querySelector('[data-tilt]');
  if (tiltEl && fine && !reduce) {
    var frame = 0;
    tiltEl.addEventListener('pointermove', function (e) {
      if (frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = 0;
        var r = tiltEl.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tiltEl.style.transform = 'perspective(900px) rotateY(' + (px * 5).toFixed(2) + 'deg) rotateX(' + (-py * 5).toFixed(2) + 'deg)';
      });
    });
    tiltEl.addEventListener('pointerleave', function () {
      tiltEl.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
    });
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
        copy.classList.add('is-copied');
        window.setTimeout(function () {
          copy.textContent = old;
          copy.classList.remove('is-copied');
        }, 1800);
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
