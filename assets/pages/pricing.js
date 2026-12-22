/* Pricing: the capacity calculator. Moved unchanged from the old site.js.
   annual = 19 + 20 * (vCPU + GB memory + NVMe GB / 10) */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tween = (el, from, to, dur = 450) => {
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(from + (to - from) * k);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const calc = $('.calc');
  if (!calc) return;
  const cpu = $('#c-cpu', calc), ram = $('#c-ram', calc), disk = $('#c-disk', calc);
  const out = { cpu: $('#o-cpu', calc), ram: $('#o-ram', calc), disk: $('#o-disk', calc), total: $('#o-total', calc), month: $('#o-month', calc), units: $('#o-units', calc), viz: $('.units', calc), mail: $('#o-mail', calc) };
  const presets = $$('.presets button', calc);
  let shown = 0;
  const fill = (el) => el.style.setProperty('--fill', `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
  const update = (animate) => {
    const c = +cpu.value, r = +ram.value, d = +disk.value;
    const units = c + r + d / 10, price = 19 + 20 * units;
    out.cpu.textContent = `${c} vCPU`;
    out.ram.textContent = `${r} GB`;
    out.disk.textContent = `${d} GB`;
    out.units.textContent = units;
    out.month.textContent = (price / 12).toFixed(2);
    if (animate && !reduce) tween(out.total, shown, price); else out.total.textContent = price;
    shown = price;
    [cpu, ram, disk].forEach(fill);
    const have = out.viz.children.length;
    const kinds = [...Array(c).fill('c'), ...Array(r).fill('r'), ...Array(d / 10).fill('d')];
    out.viz.replaceChildren(...kinds.map((k, i) => {
      const el = document.createElement('i');
      el.className = k;
      if (i < have) el.style.animation = 'none';
      return el;
    }));
    presets.forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === `${c},${r},${d}`));
    const subject = `Hosting enquiry: ${c} vCPU / ${r} GB RAM / ${d} GB NVMe ($${price}/year)`;
    out.mail.href = `mailto:admin@renta.net?subject=${encodeURIComponent(subject)}`;
  };
  [cpu, ram, disk].forEach((el) => el.addEventListener('input', () => update(true)));
  presets.forEach((b) => b.addEventListener('click', () => {
    const [c, r, d] = b.dataset.set.split(',');
    cpu.value = c; ram.value = r; disk.value = d;
    update(true);
  }));
  update(false);
})();
