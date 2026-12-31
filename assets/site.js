/* RentaNet: shared behaviour. No dependencies, no inline code (strict CSP).
   Everything here is an enhancement: the pages read in full without it.
   Page-specific scripts live in assets/pages/<page>.js. */
(() => {
  'use strict';
  const root = document.documentElement;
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
    });
  }

  root.classList.add('js');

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

  /* ---------- the day in AEST ----------
     AEST is UTC+10 all year, so no time zone database and no place name is
     needed. The wording stays within the published hours. */
  const clock = (h, m) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
  const hour = (d) => `${((d.getHours() + 11) % 12) + 1}${d.getMinutes() ? ':' + String(d.getMinutes()).padStart(2, '0') : ''}${d.getHours() < 12 ? 'am' : 'pm'}`;
  const status = $('.phone-status');
  if (status) {
    const tick = () => {
      const now = new Date();
      const t = new Date(now.getTime() + 10 * 3600e3);
      const h = t.getUTCHours();
      let text = clock(h, t.getUTCMinutes()) + ' AEST · ' +
        (h >= 10 && h < 18 ? 'Open now.' : 'Outside phone hours.');
      if (now.getTimezoneOffset() !== -600) {
        const open = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        const close = new Date(open.getTime() + 8 * 3600e3);
        text += ' On your clock, phone hours are ' + hour(open) + ' to ' + hour(close) + '.';
      }
      status.textContent = text;
    };
    tick();
    setInterval(tick, 30000);
  }
})();
