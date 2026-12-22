(() => {
  const button = document.getElementById('print-guide');
  button.addEventListener('click', () => window.print());
  button.hidden = false;
})();
