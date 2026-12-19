/* ==========================================================================
   Motion layer — GSAP + ScrollTrigger (loaded locally from assets/js/vendor)
   Runs only when GSAP loaded and the visitor has not asked for reduced motion.
   If anything fails, the page falls back to fully visible static content.
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!window.Core || !window.Core.useGsap) return;

  var gsap = window.gsap, ST = window.ScrollTrigger;
  var $ = window.Core.$, $$ = window.Core.$$;

  /* Settle an element once it has been revealed: drop the reveal hooks and inline styles,
     so hover transitions and CSS transforms work normally afterwards. */
  function settle(el) {
    el.removeAttribute('data-reveal');
    gsap.set(el, { clearProps: 'opacity,transform,visibility' });
  }

  /* Split a heading into masked words (keeps <em> styling, readable by screen readers via aria-label) */
  function split(el) {
    if (el.getAttribute('data-split-done')) return;
    el.setAttribute('data-split-done', '1');
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'sw'; o.setAttribute('aria-hidden', 'true');
            var i = document.createElement('span'); i.className = 'sw__i'; i.textContent = part;
            o.appendChild(i); frag.appendChild(o);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }

  try {
    gsap.registerPlugin(ST);
    root.classList.add('gsap-on');
    gsap.defaults({ ease: 'expo.out', duration: 1.1 });

    /* ---------- Page entrance + hero ---------- */
    var heroBits = $$('[data-hero]');
    var hero = gsap.timeline({ delay: 0.05 });
    hero
      .from('.hdr__in', { y: -28, opacity: 0, duration: 1 }, 0)
      .from('.hero__bg', { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
      .fromTo(heroBits[0], { opacity: 0, y: 18 }, { opacity: 1, y: 0 }, 0.15)
      .fromTo('[data-hero-word]', { yPercent: 115, y: 0 }, { yPercent: 0, stagger: 0.075, duration: 1.25 }, 0.25)
      .fromTo(heroBits.slice(1), { opacity: 0, y: 26 }, { opacity: 1, y: 0, stagger: 0.1 }, 0.75)
      .fromTo('[data-hero-visual]', { opacity: 0, y: 40, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 1.5 }, 0.45)
      .fromTo('.tech__i', { '--s': 0.3, '--o': 0 }, { '--s': 1, '--o': 1, stagger: 0.08, duration: 0.9, ease: 'back.out(1.8)' }, 0.95)
      .fromTo('.shape', { opacity: 0 }, { opacity: 1, stagger: 0.12, duration: 1.2, ease: 'power2.out' }, 0.9)
      .from('.marquee', { opacity: 0, y: 24, duration: 1 }, 1.1);

    root.classList.add('motion-ready');

    /* ---------- Section headings: masked word reveal ---------- */
    $$('[data-split]').forEach(function (h) {
      split(h);
      gsap.fromTo($$('.sw__i', h), { yPercent: 110 }, {
        yPercent: 0, stagger: 0.055, duration: 1.2,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true }
      });
    });

    /* ---------- Generic staggered reveals ---------- */
    function revealBatch(batch) {
      gsap.fromTo(batch, { opacity: 0, y: 42 }, {
        opacity: 1, y: 0, stagger: 0.09, duration: 1.15, overwrite: true,
        onComplete: function () { batch.forEach(settle); }
      });
    }
    ST.batch('[data-reveal]', { start: 'top 90%', once: true, onEnter: revealBatch, onEnterBack: revealBatch });

    /* ---------- Project cards: image reveal + zoom ---------- */
    $$('.pc').forEach(function (card) {
      var frame = $('.pc__frame', card), img = $('.pc__img img', card);
      var tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
      tl.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.1)
        .fromTo(img, { scale: 1.2 }, { scale: 1, duration: 1.6, clearProps: 'transform' }, 0.2);
    });

    /* ---------- Experience timeline: line draws with scroll ---------- */
    var tlFill = $('[data-timeline-fill]');
    if (tlFill) {
      gsap.fromTo(tlFill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-timeline]', start: 'top 70%', end: 'bottom 65%', scrub: 0.6 } });
      $$('.tl__node').forEach(function (n) {
        gsap.fromTo(n, { scale: 0.3, rotate: -90 }, { scale: 1, rotate: 0, duration: 1, ease: 'back.out(2)', clearProps: 'transform',
          scrollTrigger: { trigger: n, start: 'top 80%', once: true } });
      });
    }

    /* ---------- Process: progress line (horizontal on desktop, vertical on mobile) ---------- */
    var stepsFill = $('[data-steps-fill]');
    if (stepsFill) {
      var mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', function () {
        gsap.fromTo(stepsFill, { scaleX: 0, scaleY: 1 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-steps]', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
      });
      mm.add('(max-width: 1023px)', function () {
        gsap.fromTo(stepsFill, { scaleY: 0, scaleX: 1 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-steps]', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
      });
    }

    /* ---------- Subtle parallax ---------- */
    $$('[data-speed]').forEach(function (el) {
      var s = Number(el.getAttribute('data-speed')) || 0.2;
      gsap.to(el, { '--py': (s * 420) + 'px', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    });
    gsap.to('.hero .shapes', { y: -90, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .tech', { y: -50, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* ---------- Filters: show newly visible cards immediately ---------- */
    document.addEventListener('projects:filter', function (e) {
      var shown = (e.detail && e.detail.shown) || [];
      shown.forEach(function (card) {
        if (card.hasAttribute('data-reveal')) settle(card);
        gsap.set([$('.pc__frame', card), $('.pc__img img', card)], { clearProps: 'clipPath,transform' });
      });
      ST.refresh();
    });

    /* Anything already scrolled past on load (e.g. deep link to #contact) is shown immediately */
    var catchUp = function () {
      ST.refresh();
      $$('[data-reveal]').forEach(function (el) { if (el.getBoundingClientRect().bottom < 0) settle(el); });
    };
    if (document.readyState === 'complete') catchUp(); else window.addEventListener('load', catchUp);
  } catch (err) {
    root.classList.add('motion-fail', 'motion-ready');
    if (window.console) console.warn('Motion layer disabled:', err);
  }
})();
