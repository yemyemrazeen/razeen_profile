/* ==========================================================================
   Core interactions (vanilla JS, no dependencies)
   Everything here works without GSAP. assets/js/motion.js adds the GSAP layer.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  root.classList.add('js');
  if (reduceMotion.matches) root.classList.add('reduced-motion');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var motion = root.classList.contains('motion') && !reduceMotion.matches;
  var useGsap = motion && !!(window.gsap && window.ScrollTrigger);

  window.Core = { $: $, $$: $$, reduceMotion: reduceMotion, motion: motion, useGsap: useGsap };

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Local time in Chennai ---------- */
  var clocks = $$('[data-clock]');
  if (clocks.length) {
    var fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
    var tick = function () { var t = fmt.format(new Date()); clocks.forEach(function (c) { c.textContent = t; }); };
    tick(); setInterval(tick, 30000);
  }

  /* ---------- Reveal fallback (used when GSAP is unavailable) ---------- */
  function settle(el) {
    // Once revealed, drop the reveal hooks so hover transitions use their own timing
    el.removeAttribute('data-reveal');
    el.style.removeProperty('--d');
  }
  if (motion && !useGsap) {
    root.classList.add('no-gsap');
    $$('[data-hero]').forEach(function (el, i) { el.style.setProperty('--d', (i * 110 + 120) + 'ms'); });
    $$('[data-hero-word]').forEach(function (el, i) { el.style.setProperty('--d', (i * 70) + 'ms'); });
    var revealEls = $$('[data-reveal]');
    revealEls.forEach(function (el) {
      var d = el.getAttribute('data-delay');
      if (d) el.style.setProperty('--d', d + 'ms');
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.classList.add('is-visible');
          io.unobserve(el);
          setTimeout(function () { settle(el); }, 1100 + (parseInt(el.getAttribute('data-delay'), 10) || 0));
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
      window.Core.revealNow = function (els) { els.forEach(function (el) { el.classList.add('is-visible'); io.unobserve(el); settle(el); }); };
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
    root.classList.add('motion-ready');
  }

  /* ---------- Rotating roles ---------- */
  var rolesWin = $('[data-roles]');
  if (rolesWin && !reduceMotion.matches) {
    var roles = $$('.roles__item', rolesWin), ri = 0;
    setInterval(function () {
      if (document.hidden) return;
      var cur = roles[ri]; ri = (ri + 1) % roles.length; var nxt = roles[ri];
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      nxt.classList.remove('is-out'); nxt.classList.add('is-on');
      setTimeout(function () { cur.classList.remove('is-out'); }, 700);
    }, 2600);
  }

  /* ---------- Number counters (verified statistics only) ---------- */
  var counters = $$('[data-count]');
  if (counters.length && motion && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = Number(el.getAttribute('data-count')), t0 = null, dur = 1400;
        cio.unobserve(el);
        var step = function (t) {
          if (t0 === null) t0 = t;
          var k = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - k, 4);
          el.textContent = Math.round(end * eased);
          if (k < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = $('[data-menu-toggle]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) { var f = $('a, button', menu); if (f) setTimeout(function () { f.focus(); }, 60); }
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !e.target.closest('[data-header]')) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024) setMenu(false); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = $$('[data-nav]');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    var current = null;
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) current = e.target.id; });
      navLinks.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + current;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      document.dispatchEvent(new CustomEvent('nav:change', { detail: current }));
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- Scroll progress + header state ---------- */
  var progress = $$('[data-progress]');
  var header = $('[data-header]');
  var ticking = false;
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? window.scrollY / h : 0;
    progress.forEach(function (b) { b.style.transform = 'scaleX(' + p + ')'; });
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Sliding pill helper (nav + filters) ---------- */
  function movePill(pill, target) {
    if (!pill) return;
    if (!target) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = target.offsetWidth + 'px';
    if (pill.classList.contains('seg__pill')) {
      pill.style.height = target.offsetHeight + 'px';
      pill.style.transform = 'translate(' + target.offsetLeft + 'px,' + target.offsetTop + 'px)';
    } else pill.style.transform = 'translateX(' + target.offsetLeft + 'px)';
  }

  /* ---------- Project filters ---------- */
  var filterBtns = $$('[data-filter]');
  var seg = $('.seg');
  var segPill = seg && $('.seg__pill', seg);
  var grid = $('[data-pgrid]');
  function placeSegPill() { movePill(segPill, seg && $('.seg__btn.is-active', seg)); }
  if (segPill) { seg.classList.add('has-pill'); placeSegPill(); }
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      placeSegPill();
      if (grid) grid.classList.toggle('is-filtered', cat !== 'all');
      var shown = [];
      $$('[data-cat]').forEach(function (item) {
        var show = cat === 'all' || item.getAttribute('data-cat') === cat;
        item.classList.toggle('is-hidden', !show);
        item.hidden = !show;
        item.classList.remove('is-entering');
        if (show) shown.push(item);
      });
      if (window.Core.revealNow) window.Core.revealNow(shown);
      document.dispatchEvent(new CustomEvent('projects:filter', { detail: { cat: cat, shown: shown } }));
      if (motion) {
        shown.forEach(function (item, i) {
          void item.offsetWidth;
          item.style.animationDelay = (i * 60) + 'ms';
          item.classList.add('is-entering');
          item.addEventListener('animationend', function () { item.classList.remove('is-entering'); item.style.animationDelay = ''; }, { once: true });
        });
      }
      var status = $('[data-filter-status]');
      if (status) {
        var n = shown.length;
        status.textContent = n + ' project' + (n === 1 ? '' : 's') + ' shown';
      }
    });
  });

  /* ---------- Project case-study modal ---------- */
  var dataEl = $('#project-data');
  var modal = $('#project-modal');
  var projects = dataEl ? JSON.parse(dataEl.textContent) : [];
  var ACCENT = { sky: ['#E5F1FF', '#EFE9FF'], lavender: ['#EFE9FF', '#FFE8F1'], mint: ['#E2F7EE', '#E5F1FF'],
    peach: ['#FFEEE3', '#FFE8F1'], aqua: ['#DFF6F7', '#E2F7EE'], pink: ['#FFE8F1', '#EFE9FF'] };
  var lastFocus = null;
  function slot(name) { return modal ? $('[data-slot="' + name + '"]', modal) : null; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function phHTML(v) {
    if (v && typeof v === 'object' && v.placeholder) return '<span class="ph">[' + esc(v.text) + ']</span>';
    return esc(v);
  }
  function fill(p) {
    slot('title').textContent = p.title;
    if (slot('kind')) slot('kind').textContent = p.kind;
    var idx = projects.indexOf(p);
    if (slot('count')) slot('count').textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(projects.length).padStart(2, '0');
    var img = slot('img');
    if (img) { img.src = p.imgSrc; img.alt = p.title + ' — ' + p.kind + ' screenshot'; img.classList.toggle('is-tall', !!p.tall); }
    var shot = img && img.parentElement;
    if (shot) {
      shot.classList.toggle('is-tall', !!p.tall);
      shot.scrollTop = 0;
      var a = ACCENT[p.accent] || ACCENT.sky;
      shot.style.setProperty('--a1', a[0]); shot.style.setProperty('--a2', a[1]);
      if (p.tall) { shot.setAttribute('tabindex', '0'); shot.setAttribute('aria-label', 'Full-page screenshot, scrollable'); }
      else { shot.removeAttribute('tabindex'); shot.removeAttribute('aria-label'); }
    }
    if (slot('summary')) slot('summary').textContent = p.summary;
    if (slot('tags')) slot('tags').innerHTML = (p.tags || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    if (slot('objective')) slot('objective').textContent = p.objective;
    if (slot('highlights')) slot('highlights').innerHTML = p.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('');
    // Rows still marked as placeholders in the project data are hidden rather than shown unfinished
    ['role', 'tools'].forEach(function (k) {
      var el = slot(k); if (!el) return;
      var v = p[k], empty = !v || (typeof v === 'object' && v.placeholder);
      el.parentElement.hidden = empty;
      el.innerHTML = empty ? '' : phHTML(v);
    });
    var link = slot('link');
    if (link) {
      if (p.link) { link.href = p.link; link.hidden = false; var l = $('[data-slot="link-label"]', link); if (l) l.textContent = p.link_label; }
      else link.hidden = true;
    }
    modal.setAttribute('data-index', idx);
  }
  function openProject(id, dir) {
    var p = projects.filter(function (x) { return x.id === id; })[0];
    if (!p || !modal) return;
    var wasOpen = modal.open;
    if (!wasOpen) lastFocus = document.activeElement;
    fill(p);
    var body = $('[data-modal-body]', modal);
    if (wasOpen && body && motion) {
      body.style.setProperty('--swap', (dir < 0 ? -24 : 24) + 'px');
      body.classList.remove('is-swapping'); void body.offsetWidth; body.classList.add('is-swapping');
    }
    if (body) body.scrollTop = 0;
    if (!wasOpen) {
      modal.classList.remove('is-closing');
      if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
      document.body.classList.add('modal-open');
    }
  }
  function finishClose() {
    modal.classList.remove('is-closing');
    if (typeof modal.close === 'function' && modal.open) modal.close(); else modal.removeAttribute('open');
  }
  function closeProject() {
    if (!modal || !modal.open || modal.classList.contains('is-closing')) return;
    if (!motion) { finishClose(); return; }
    modal.classList.add('is-closing');
    var done = false;
    var end = function () { if (done) return; done = true; finishClose(); };
    modal.addEventListener('animationend', end, { once: true });
    setTimeout(end, 380);
  }
  function stepProject(delta) {
    var i = Number(modal.getAttribute('data-index')) + delta;
    var p = projects[(i + projects.length) % projects.length];
    openProject(p.id, delta);
  }
  if (modal) {
    modal.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
    modal.addEventListener('cancel', function (e) { e.preventDefault(); closeProject(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) closeProject(); });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); stepProject(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepProject(-1); }
    });
    $$('[data-modal-close]', modal).forEach(function (b) { b.addEventListener('click', closeProject); });
    $$('[data-modal-step]', modal).forEach(function (b) {
      b.addEventListener('click', function () { stepProject(Number(b.getAttribute('data-modal-step'))); });
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-project]');
    if (t) { e.preventDefault(); openProject(t.getAttribute('data-project')); }
  });
  window.Core.openProject = openProject;

  /* ---------- Contact form → sends through EmailJS (falls back to the visitor's email app) ---------- */
  var form = $('#contact-form');
  if (form) {
    var status = $('[data-form-status]', form);
    var sendBtn = $('[type="submit"]', form);
    var sendLabel = $('[data-send-label]', form);
    var done = $('[data-form-done]');
    var doneText = $('[data-form-done-text]');
    var to = form.getAttribute('data-to');
    var cfg = {
      service: form.getAttribute('data-emailjs-service') || '',
      template: form.getAttribute('data-emailjs-template') || '',
      key: form.getAttribute('data-emailjs-key') || '',
      autoreply: form.getAttribute('data-emailjs-autoreply') || ''
    };
    var endpoint = form.getAttribute('data-endpoint') || '';
    var hasAutoreply = cfg.autoreply && cfg.autoreply.indexOf('YOUR_') !== 0;
    var emailjsSend = function (templateId, params, signal) {
      return fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: signal,
        body: JSON.stringify({ service_id: cfg.service, template_id: templateId, user_id: cfg.key, template_params: params })
      }).then(function (res) {
        if (!res.ok) return res.text().then(function (t) { throw new Error(t || ('HTTP ' + res.status)); });
        return res;
      });
    };
    var configured = [cfg.service, cfg.template, cfg.key].every(function (v) { return v && v.indexOf('YOUR_') !== 0; });
    var lastSent = 0;

    var setStatus = function (text, state) {
      if (!status) return;
      status.textContent = text;
      if (state) status.dataset.state = state; else delete status.dataset.state;
    };
    var setBusy = function (busy) {
      if (!sendBtn) return;
      sendBtn.disabled = busy;
      sendBtn.classList.toggle('is-busy', busy);
      sendBtn.setAttribute('aria-busy', String(busy));
      if (sendLabel) sendLabel.textContent = busy ? 'Sending…' : 'Send message';
    };
    var openMailApp = function (d) {
      var body = d.message + '\n\n— ' + d.name + '\n' + d.email + '\n' + d.phone;
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(body);
    };
    var showDone = function (d) {
      if (sendBtn) sendBtn.classList.add('is-sent');
      setTimeout(function () {
        if (sendBtn) sendBtn.classList.remove('is-sent');
        if (!done) { setStatus('Message sent. Thanks, I\'ll be in touch soon.', 'ok'); form.reset(); return; }
        if (doneText) doneText.textContent = 'Thanks, ' + d.name.split(' ')[0] + '. ' + (d.confirmSent ? 'A confirmation is on its way to ' + d.email + ', and I\'ll reply soon.' : 'I\'ll reply to ' + d.email + ' soon.');
        form.hidden = true;
        done.hidden = false;
        done.focus({ preventScroll: true });
      }, 450);
    };

    $$('[required]', form).forEach(function (f) {
      f.addEventListener('input', function () {
        if (f.getAttribute('aria-invalid') !== 'true') return;
        var ok = f.value.trim() !== '' && f.checkValidity();
        if (ok && f.hasAttribute('data-phone')) { var n = f.value.replace(/\D/g, '').length; ok = n >= 7 && n <= 15; }
        if (ok) f.setAttribute('aria-invalid', 'false');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sendBtn && sendBtn.disabled) return;
      var ok = true;
      $$('[required]', form).forEach(function (f) {
        var valid = f.value.trim() !== '' && f.checkValidity();
        if (valid && f.hasAttribute('data-phone')) { var n = f.value.replace(/\D/g, '').length; valid = n >= 7 && n <= 15; }
        f.setAttribute('aria-invalid', String(!valid));
        if (!valid && ok) { f.focus(); ok = false; }
      });
      if (!ok) { setStatus('Please fill in the highlighted fields.', 'error'); return; }

      var d = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim().replace(/\s+/g, ' '),
        subject: (form.elements.subject && form.elements.subject.value.trim()) || 'Project enquiry',
        message: form.elements.message.value.trim()
      };

      // Spam trap: bots fill the hidden field. Pretend it worked and send nothing.
      if (form.elements.company && form.elements.company.value) { showDone(d); return; }

      if (!configured && !endpoint) {
        openMailApp(d);
        setStatus('Opening your email app… If nothing happens, write to ' + to, 'ok');
        return;
      }
      if (Date.now() - lastSent < 30000) { setStatus('Just sent one. Please wait a few seconds before sending another.', 'error'); return; }

      setBusy(true);
      setStatus('');
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 15000);

      var params = {
        name: d.name,
        email: d.email,
        phone: d.phone,
        phone_link: d.phone.replace(/[^\d+]/g, ''),
        phone_wa: d.phone.replace(/\D/g, ''),
        subject: d.subject,
        message: d.message,
        sent_at: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) + ' IST',
        page: location.href
      };
      var send = configured
        ? emailjsSend(cfg.template, params, ctrl ? ctrl.signal : undefined)
        : fetch(endpoint, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
            signal: ctrl ? ctrl.signal : undefined
          }).then(function (res) {
            // Only a JSON {ok:true} counts as sent (a host without PHP would return the file itself).
            return res.json().catch(function () { return {}; }).then(function (j) {
              if (!res.ok || !j.ok) throw new Error(j.message || ('HTTP ' + res.status));
              d.confirmSent = /confirmation/i.test(j.message || '');
            });
          });
      send.then(function () {
        lastSent = Date.now();
        // Confirmation email to the visitor. Runs after the main email; if it fails, the visitor still sees success.
        if (configured && hasAutoreply) {
          d.confirmSent = true;
          emailjsSend(cfg.autoreply, params).catch(function (err) { if (window.console) console.warn('Contact form auto-reply:', err); });
        }
        showDone(d);
      }).catch(function (err) {
        if (window.console) console.warn('Contact form:', err);
        setStatus('', 'error');
        if (status) {
          status.textContent = 'Couldn\'t send right now. ';
          var a = document.createElement('a');
          a.href = '#'; a.className = 'form-status__link'; a.textContent = 'Use your email app instead';
          a.addEventListener('click', function (ev) { ev.preventDefault(); openMailApp(d); });
          status.appendChild(a);
        }
      }).then(function () {
        if (timer) clearTimeout(timer);
        setBusy(false);
      });
    });

    $$('[data-form-reset]').forEach(function (b) {
      b.addEventListener('click', function () {
        form.reset();
        setStatus('');
        $$('[aria-invalid]', form).forEach(function (f) { f.setAttribute('aria-invalid', 'false'); });
        if (done) done.hidden = true;
        form.hidden = false;
        if (form.elements.name) form.elements.name.focus();
      });
    });
  }

  /* ---------- Copy email buttons ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var label = $('[data-copy-label]', b) || b;
      var done = function (ok) {
        var prev = label.textContent; label.textContent = ok ? 'Copied!' : 'Copy failed';
        b.classList.add('is-copied');
        setTimeout(function () { label.textContent = prev; b.classList.remove('is-copied'); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  });

  /* ---------- Pointer effects: magnetic buttons, spotlight cards, hero tilt ---------- */
  if (motion && finePointer.matches) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.28, y = (e.clientY - r.top - r.height / 2) * 0.4;
        el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      });
      el.addEventListener('pointerleave', function () { el.style.translate = ''; });
    });

    $$('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    var hero = $('.hero'), card = $('[data-tilt]'), chips = $$('[data-depth]');
    if (hero && card) {
      var raf = null;
      hero.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
          card.style.transform = 'rotateY(' + (nx * 10).toFixed(2) + 'deg) rotateX(' + (-ny * 8).toFixed(2) + 'deg)';
          chips.forEach(function (c) {
            var d = Number(c.getAttribute('data-depth')) || 1;
            c.style.setProperty('--tx', (nx * 26 * d).toFixed(1) + 'px');
            c.style.setProperty('--ty', (ny * 22 * d).toFixed(1) + 'px');
          });
        });
      });
      hero.addEventListener('pointerleave', function () {
        card.style.transform = '';
        chips.forEach(function (c) { c.style.setProperty('--tx', '0px'); c.style.setProperty('--ty', '0px'); });
      });
    }
  }

  /* ---------- Nav pill indicator ---------- */
  var nav = $('[data-underline]');
  var bar = nav && $('.nav__bar', nav);
  function activeLink() { return nav && $('.nav__a.is-active', nav); }
  function placeBar(target) { movePill(bar, target || activeLink()); }
  if (nav && bar) {
    document.addEventListener('nav:change', function () { placeBar(); });
    $$('.nav__a', nav).forEach(function (a) { a.addEventListener('mouseenter', function () { placeBar(a); }); a.addEventListener('focus', function () { placeBar(a); }); });
    nav.addEventListener('mouseleave', function () { placeBar(); });
  }
  function relayout() { placeBar(); placeSegPill(); }
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  /* ---------- Back to top ---------- */
  var top = $('[data-to-top]');
  if (top) {
    window.addEventListener('scroll', function () { top.classList.toggle('is-on', window.scrollY > window.innerHeight); }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' }); });
  }
})();
