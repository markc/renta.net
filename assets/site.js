/* RentaNet: shared behaviour. No dependencies, no inline code (strict CSP).
   Everything here is an enhancement: the pages read in full without it.
   Page-specific scripts live in assets/pages/<page>.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  window.rentanetReady = true;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- compact menu ---------- */
  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    const setMenu = (open) => {
      root.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open);
    };
    menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !root.classList.contains('menu-open')) return;
      setMenu(false);
      menuBtn.focus();
    });
    $$('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    /* Tabbing out of the open panel closes it, so focus never goes behind it. */
    document.addEventListener('focusin', (e) => {
      if (root.classList.contains('menu-open') && !e.target.closest('.mast nav, .menu-btn')) setMenu(false);
    });
  }

  /* ---------- Services submenu ----------
     With scripts on, .open alone shows the list, so aria-expanded always
     matches what is on screen. A mouse opens it by hovering; a click or Enter
     pins it open. Escape, a click elsewhere or focus leaving closes it.
     Without scripts, CSS hover and focus-within open it instead. */
  $$('.has-sub').forEach((li) => {
    const btn = $('.sub-btn', li);
    let pinned = false;
    const set = (open) => {
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      if (!open) pinned = false;
    };
    btn.addEventListener('click', () => {
      if (pinned) return set(false);
      set(true);
      pinned = true;
    });
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') set(true); });
    li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !pinned) set(false); });
    li.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !li.classList.contains('open')) return;
      e.stopPropagation();
      set(false);
      btn.focus();
    });
    li.addEventListener('focusout', (e) => { if (e.relatedTarget && !li.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click', (e) => { if (!li.contains(e.target)) set(false); });
  });

  /* ---------- light / dark ---------- */
  const toggle = $('.theme-toggle');
  if (toggle) {
    const label = () => toggle.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    label();
    toggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('rentanet-theme', root.dataset.theme); } catch (e) { /* private mode */ }
      label();
      dispatchEvent(new Event('themechange'));
    });
  }

  /* ---------- [data-watch]: add .seen the first time it scrolls into view ----------
     For things that draw, stamp, wipe, count, rise or fade in (see "motion" in
     site.css). The finished state must be the default; only hide or move
     things under `.js [data-watch]:not(.seen)`.
     Anything already on screen, or above it, when the page loads gets .seen
     and .now together: it is simply there, with no motion, so nothing in the
     first view or at a deep link's target can arrive late.

     data-watch="play" is the exception, for drawings only (never text, a
     price or a control): it waits until it can be watched. It gets .seen when
     half of it is in view, or half a screen of it when it is taller than the
     screen, and that includes straight after load, so a drawing that
     straddles the bottom of the first screen plays when the reader reaches
     it and not before. It gets .now only if it is wholly above the screen at
     load (a deep link further down), or for printing. */
  const watched = $$('[data-watch]');
  if (watched.length) {
    const seeAll = () => watched.forEach((el) => el.classList.add('seen', 'now'));
    if (!('IntersectionObserver' in window)) seeAll();
    else {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        /* a tenth of it in view, or any of it when it is too tall for that */
        if (!e.isIntersecting || (e.intersectionRatio < 0.1 && e.boundingClientRect.height < innerHeight * 4)) return;
        e.target.classList.add('seen');
        io.unobserve(e.target);
      }), { rootMargin: '0px 0px -12% 0px', threshold: [0, 0.1] });
      const steps = [];
      for (let i = 0; i <= 40; i += 1) steps.push(i / 40);
      const playIo = new IntersectionObserver((entries) => entries.forEach((e) => {
        const need = Math.min(e.boundingClientRect.height, innerHeight) / 2;
        if (!e.isIntersecting || e.intersectionRect.height < need - 1) return;
        e.target.classList.add('seen');
        playIo.unobserve(e.target);
      }), { threshold: steps });
      watched.forEach((el) => {
        const box = el.getBoundingClientRect();
        if (el.getAttribute('data-watch') === 'play') {
          if (box.bottom <= 0) el.classList.add('seen', 'now');
          else playIo.observe(el);
        } else if (box.top < innerHeight) el.classList.add('seen', 'now');
        else io.observe(el);
      });
    }
    /* printing shows every part, whether or not it was scrolled to */
    addEventListener('beforeprint', seeAll);
  }

  /* ---------- printing: every answer open ---------- */
  let shut = [];
  addEventListener('beforeprint', () => {
    shut = $$('details:not([open])');
    shut.forEach((d) => { d.open = true; });
  });
  addEventListener('afterprint', () => {
    shut.forEach((d) => { d.open = false; });
    shut = [];
  });

  /* ---------- .fonts-ok: the display face has really loaded ----------
     For drawings laid over type and measured from Manrope (the lead through
     the 8 on About). Without this class they stay hidden and the type is plain. */
  if (document.fonts && document.fonts.load) {
    document.fonts.load('800 1em Manrope').then((faces) => {
      if (faces.length) root.classList.add('fonts-ok');
    }).catch(() => {});
  }

  /* ---------- the day in AEST ----------
     AEST is UTC+10 all year, so no time zone database and no place name is
     needed. The wording stays within the published hours. */
  const clock = (h, m) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
  const hour = (d) => `${((d.getHours() + 11) % 12) + 1}${d.getMinutes() ? ':' + String(d.getMinutes()).padStart(2, '0') : ''}${d.getHours() < 12 ? 'am' : 'pm'}`;
  $$('[data-daybar]').forEach((bar) => {
    const mark = $('.daybar-now', bar), say = $('[data-daybar-now]', bar), local = $('[data-daybar-local]', bar);
    /* The hours are already printed beside the contact details, so with
       scripts on the fixed sentence gives way to the time and the answer. */
    const fixed = $('[data-daybar-static]', bar);
    if (fixed) fixed.hidden = true;
    const tick = () => {
      const t = new Date(Date.now() + 10 * 3600e3);
      const h = t.getUTCHours(), m = t.getUTCMinutes();
      mark.hidden = false;
      mark.style.left = `${(((h * 60 + m) / 1440) * 100).toFixed(2)}%`;
      say.textContent = `${clock(h, m)} AEST \u00b7 ${h >= 10 && h < 18 ? 'Inside' : 'Outside'} phone hours.`;
    };
    tick();
    setInterval(tick, 30000);
    const d = new Date();
    if (d.getTimezoneOffset() !== -600) {
      const open = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0));
      const shut = new Date(open.getTime() + 8 * 3600e3);
      local.textContent = `On your clock, phone hours are ${hour(open)} to ${hour(shut)}.`;
    }
  });
})();
