(() => {
  const get = id => document.getElementById(id);
  const presets = document.querySelectorAll('.presets button');
  const names = ['cpu', 'ram', 'disk'];
  const sliders = names.map(name => get('c-' + name));
  const status = document.querySelector('.calc [role=status]');
  const quick = document.querySelector('.quick');
  const totals = [quick, document.querySelector('.sum')];

  function update(changed) {
    const values = sliders.map(input => input.valueAsNumber);
    const [cpu, ram, disk] = values;
    const units = cpu + ram + disk / 10;
    const price = 19 + 20 * units;
    const quantities = [cpu, ram, disk / 10];
    const specs = [cpu + ' vCPU', ram + ' GB RAM', disk + ' GB NVMe'];
    sliders.forEach((slider, i) => {
      const line = get('bill-' + names[i]);
      line.classList.toggle('changed', slider === changed);
      line.firstElementChild.textContent = specs[i];
      line.lastElementChild.textContent = '$' + 20 * quantities[i];
      get('o-' + names[i]).textContent = specs[i];
      slider.setAttribute('aria-valuetext', specs[i]);
    });
    presets.forEach(button => button.setAttribute('aria-pressed', button.dataset.set === values.join(',')));
    get('o-units').textContent = units;
    const priceChanged = get('o-total').textContent !== String(price);
    get('o-total').textContent = price;
    get('o-month').textContent = (price / 12).toFixed(2);
    quick.textContent = '$' + price + '/year';
    if (priceChanged) {
      totals.forEach(total => total.classList.remove('updated'));
      void quick.offsetWidth; // Restart the rule even on successive slider ticks.
      totals.forEach(total => total.classList.add('updated'));
    }
    const subject = 'Hosting enquiry: ' + specs.join(' / ') + ' (' + quick.textContent + ')';
    get('o-mail').href = 'mailto:admin@renta.net?subject=' + encodeURIComponent(subject);
  }

  const announce = () => { status.textContent = 'Annual estimate ' + quick.textContent; };
  sliders.forEach(input => {
    input.addEventListener('input', () => update(input));
    input.addEventListener('change', announce);
  });
  presets.forEach(button => button.addEventListener('click', () => {
    button.dataset.set.split(',').forEach((value, i) => { sliders[i].value = value; });
    update();
    announce();
  }));
  update();
  get('controls').hidden = false;
})();
