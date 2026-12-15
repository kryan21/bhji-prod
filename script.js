/* The Story Tellers — shared interactions (V30, clean rewrite) */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header state */
  var header = document.querySelector('.header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* active nav */
  var page = (location.pathname.split('/').pop() || 'index.html');
  if (page === '') page = 'index.html';
  document.querySelectorAll('.nav a, .mobile-menu a[data-nav]').forEach(function (a) {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });

  /* mobile menu */
  var mm = document.querySelector('.mobile-menu');
  var burger = document.querySelector('.burger');
  var mmClose = document.querySelector('.mm-close');
  function closeMM() { if (mm) { mm.classList.remove('open'); document.body.style.overflow = ''; } }
  if (burger && mm) burger.addEventListener('click', function () { mm.classList.add('open'); document.body.style.overflow = 'hidden'; });
  if (mmClose) mmClose.addEventListener('click', closeMM);
  if (mm) mm.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMM); });

  /* reveal on scroll — fail-safe: everything shows even if IO misbehaves */
  var rvEls = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  if (reduced || !('IntersectionObserver' in window)) {
    rvEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px 90px 0px' });
    rvEls.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      rvEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('in');
      });
    }, 1600);
  }

  /* films rail arrows (native scroll-snap rail) */
  var rail = document.querySelector('.films-rail');
  if (rail) {
    var step = function () { return Math.min(560, rail.clientWidth * 0.85); };
    var prev = document.querySelector('[data-rail-prev]');
    var next = document.querySelector('[data-rail-next]');
    if (prev) prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
  }

  /* film player modal */
  var modal = document.querySelector('#filmModal');
  var video = modal ? modal.querySelector('video') : null;
  var mTitle = modal ? modal.querySelector('[data-mtitle]') : null;
  var mMeta = modal ? modal.querySelector('[data-mmeta]') : null;
  var mLink = modal ? modal.querySelector('[data-mlink]') : null;
  function openFilm(src, title, meta, ig) {
    if (!modal || !video) return;
    video.src = src; video.poster = '';
    if (mTitle) mTitle.textContent = title || '';
    if (mMeta) mMeta.textContent = meta || '';
    if (mLink) mLink.href = ig || '#';
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
    var p = video.play(); if (p && p.catch) p.catch(function () {});
  }
  function closeFilm() {
    if (!modal || !video) return;
    video.pause(); video.removeAttribute('src'); video.load();
    modal.classList.remove('open'); document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-film]').forEach(function (el) {
    el.addEventListener('click', function () {
      openFilm(el.getAttribute('data-film'), el.getAttribute('data-title'), el.getAttribute('data-meta'), el.getAttribute('data-ig'));
    });
  });
  if (modal) {
    modal.querySelector('.modal-close').addEventListener('click', closeFilm);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeFilm(); });
  }

  /* gallery filter */
  var fBtns = document.querySelectorAll('.filter-btn');
  var gItems = document.querySelectorAll('.gal-item');
  fBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      fBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      gItems.forEach(function (it) {
        var cats = (it.getAttribute('data-cat') || '').split(' ');
        it.classList.toggle('hide', f !== 'all' && cats.indexOf(f) === -1);
      });
    });
  });

  /* lightbox (gallery + home work cards) with prev/next */
  var lb = document.querySelector('#lightbox');
  var lbItems = Array.prototype.slice.call(document.querySelectorAll('.gal-item, [data-lightbox]'));
  if (lb && lbItems.length) {
    var lbImg = lb.querySelector('img'), lbT = lb.querySelector('[data-ltitle]'),
        lbM = lb.querySelector('[data-lmeta]'), lbA = lb.querySelector('[data-llink]');
    var cur = 0;
    function visible() { return lbItems.filter(function (it) { return !it.classList.contains('hide'); }); }
    function show(item) {
      var im = item.querySelector('img');
      lbImg.src = im ? im.src : '';
      lbImg.alt = im ? im.alt : '';
      if (lbT) lbT.textContent = item.getAttribute('data-title') || '';
      if (lbM) lbM.textContent = item.getAttribute('data-meta') || '';
      if (lbA) lbA.href = item.getAttribute('data-ig') || '#';
    }
    function openLB(item) {
      var vis = visible(); cur = Math.max(0, vis.indexOf(item));
      show(item); lb.classList.add('open'); document.body.style.overflow = 'hidden';
    }
    function closeLB() { lb.classList.remove('open'); document.body.style.overflow = ''; }
    function stepLB(dir) {
      var vis = visible(); if (!vis.length) return;
      cur = (cur + dir + vis.length) % vis.length; show(vis[cur]);
    }
    lbItems.forEach(function (it) { it.addEventListener('click', function () { openLB(it); }); });
    lb.querySelector('.modal-close').addEventListener('click', closeLB);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLB(); });
    if (lbItems.length > 1) {
      var prevB = document.createElement('button');
      prevB.className = 'lb-nav lb-prev'; prevB.innerHTML = '&#8249;'; prevB.setAttribute('aria-label', 'Previous photo');
      var nextB = document.createElement('button');
      nextB.className = 'lb-nav lb-next'; nextB.innerHTML = '&#8250;'; nextB.setAttribute('aria-label', 'Next photo');
      lb.appendChild(prevB); lb.appendChild(nextB);
      prevB.addEventListener('click', function (e) { e.stopPropagation(); stepLB(-1); });
      nextB.addEventListener('click', function (e) { e.stopPropagation(); stepLB(1); });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'ArrowLeft') stepLB(-1);
        if (e.key === 'ArrowRight') stepLB(1);
      });
    }
    window.__closeLB = closeLB;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeFilm(); closeMM();
    if (window.__closeLB) window.__closeLB();
  });

  /* faq */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q'), a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.addEventListener('click', function () {
      var open = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) {
        o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!open) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });

  /* animated counters */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduced || !('IntersectionObserver' in window)) {
      el.textContent = target.toLocaleString('en-IN') + suffix; return;
    }
    var started = false;
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || started) return; started = true;
        var t0 = null, dur = 1500;
        function tick(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString('en-IN') + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick); cio.disconnect();
      });
    }, { threshold: 0.4 });
    cio.observe(el);
  });

  /* package preselect via ?package= */
  var params = new URLSearchParams(location.search);
  var pkgSel = document.querySelector('#pkgSelect');
  if (pkgSel && params.get('package')) pkgSel.value = params.get('package');

  /* enquiry form -> WhatsApp */
  var form = document.querySelector('#enquiryForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var lines = [
        'Hello The Story Tellers! I want to enquire about wedding photography.',
        'Names: ' + v('fNames'),
        'Phone: ' + v('fPhone'),
        'Wedding date: ' + v('fDate'),
        'City / Venue: ' + v('fCity'),
        'Package: ' + v('pkgSelect'),
        'Message: ' + v('fMsg')
      ].filter(function (l) { return l.indexOf(':') === -1 || l.split(':').slice(1).join(':').trim() !== ''; });
      window.open('https://wa.me/918595368753?text=' + encodeURIComponent(lines.join('\n')), '_blank');
    });
  }

  /* footer year */
  var yr = document.querySelector('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();

  /* inline film previews: muted loop on screen, pause off screen */
  var vids = Array.prototype.slice.call(document.querySelectorAll('video.film-vid'));
  if (vids.length && !reduced && 'IntersectionObserver' in window) {
    function load(v) { if (!v.getAttribute('src') && v.getAttribute('data-src')) { v.src = v.getAttribute('data-src'); v.load(); } }
    function tryPlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { load(e.target); tryPlay(e.target); }
        else e.target.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.1 });
    vids.forEach(function (v) { vio.observe(v); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { vids.forEach(function (v) { v.pause(); }); return; }
      vids.forEach(function (v) {
        var r = v.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) { load(v); tryPlay(v); }
      });
    });
  }

  /* hero film honours reduced motion */
  if (reduced) {
    var hv = document.querySelector('video.hero-bg');
    if (hv) { hv.removeAttribute('autoplay'); hv.pause(); }
  }
})();
