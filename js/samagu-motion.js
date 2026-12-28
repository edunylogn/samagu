/* Samagú — movimiento al hacer scroll. JavaScript puro, sin librerías. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------- Contadores: de 0 hasta la cifra ---------- */
  var ease = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  function countUp(el, delay) {
    var to = parseInt(el.getAttribute('data-to'), 10), dur = 2300;
    var strong = el.parentNode, t0 = performance.now() + delay;
    (function frame(now) {
      var t = Math.min(Math.max((now - t0) / dur, 0), 1);
      el.textContent = Math.round(to * ease(t));
      if (t < 1) { requestAnimationFrame(frame); }
      else { el.textContent = to; strong.classList.add('done'); }
    })(performance.now());
  }

  /* ---------- Aparición escalonada ---------- */
  var groups = [
    ['.section-kicker', 'up'], ['.intro-grid h2', 'up'], ['.intro-copy > *', 'up'],
    ['.stats-head > *', 'up'], ['.stat', 'up'],
    ['.history-image', 'img'], ['.history-copy > *', 'up'],
    ['.section-heading > *', 'up'], ['.service-card', 'up'],
    ['.sectors-layout > div:first-child > *', 'up'], ['.sector-list > div', 'up'],
    ['.project-card', 'img'], ['.projects-footnote', 'up'],
    ['.team-card', 'up'], ['.team-note', 'up'],
    ['.values-grid > div:first-child > *', 'up'], ['.values-list span', 'up'],
    ['.contact-grid > div:first-child > *', 'up'], ['.contact-block', 'up'],
    ['.footer-inner > *', 'up']
  ];

  var targets = [], wipes = [];
  if (!reduce) {
    groups.forEach(function (g) {
      $(g[0]).forEach(function (el) {
        if (el.classList.contains('reveal') || el.classList.contains('reveal-img')) { return; }
        var sibs = Array.prototype.filter.call(el.parentNode.children, function (n) { return n.matches(g[0].split(' ').pop()) || n === el; });
        var i = Math.max(sibs.indexOf(el), 0);
        el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
        el.classList.add(g[1] === 'img' ? 'reveal-img' : 'reveal');
        targets.push(el);
      });
    });
  }

  var counters = $('.count');
  var statEls = $('.stat');
  if (!reduce) { counters.forEach(function (c) { c.textContent = '0'; }); }

  var statIndex = function (el) { return statEls.indexOf(el.closest('.stat')); };

  function show(el) {
    el.classList.add('in');
    if (el.classList.contains('stat')) {
      var c = el.querySelector('.count');
      if (c && !reduce) { countUp(c, statIndex(el) * 160); }
    }
  }

  if (!reduce) {
    if (hasIO) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
      targets.forEach(function (el) {
        // los elementos recortados con clip-path no cuentan como visibles para el
        // observer: esos se revisan en el scroll (ver update)
        if (el.classList.contains('reveal-img')) { wipes.push(el); } else { io.observe(el); }
      });
    } else {
      targets.forEach(show);
    }
  }

  /* ---------- Scroll: barra, menú, enlace activo, parallax ---------- */
  var header = $('.site-header')[0];
  var bar = $('.scroll-progress')[0];
  var navLinks = $('.main-nav > a:not(.nav-contact)');
  var spy = navLinks.map(function (a) {
    var id = a.getAttribute('href');
    return { a: a, el: id && id.charAt(0) === '#' ? doc.querySelector(id) : null };
  }).filter(function (s) { return s.el; });
  var heroVisual = $('.hero-visual')[0], heroGrid = $('.hero-grid')[0];
  var cards = $('.project-card');
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop, vh = window.innerHeight;
    var max = Math.max(root.scrollHeight - vh, 1);
    if (bar) { bar.style.transform = 'scaleX(' + Math.min(y / max, 1) + ')'; }
    if (header) { header.classList.toggle('is-scrolled', y > 24); }

    // enlace activo: la última sección cuyo inicio ya pasó el 40% de la pantalla
    var current = null;
    spy.forEach(function (s) { if (s.el.getBoundingClientRect().top <= vh * 0.4) { current = s; } });
    if (y + vh >= root.scrollHeight - 4 && spy.length) { current = spy[spy.length - 1]; }
    spy.forEach(function (s) { s.a.classList.toggle('is-active', s === current); });

    if (!reduce) {
      for (var i = wipes.length - 1; i >= 0; i--) {
        if (wipes[i].getBoundingClientRect().top < vh * 0.88) { wipes[i].classList.add('in'); wipes.splice(i, 1); }
      }
    }
    if (reduce) { return; }
    if (y < vh * 1.2) {
      if (heroVisual) { heroVisual.style.setProperty('--hy', (y * 0.07).toFixed(1) + 'px'); }
      if (heroGrid) { heroGrid.style.setProperty('--gy', (y * 0.18).toFixed(1) + 'px'); }
    }
    cards.forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) { return; }
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      c.style.setProperty('--py', (p * -22).toFixed(1) + 'px');
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
