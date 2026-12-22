(() => {
  const button = document.getElementById('print-guide');
  button.addEventListener('click', () => {
    document.body.classList.add('printing-guide');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('printing-guide'));
  button.hidden = false;
})();
