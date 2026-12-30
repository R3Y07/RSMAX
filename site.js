// The two calculators, with the same rules as the app: Epley estimate, and rank targets of 0.05 x bodyweight a step.
(() => {
  const $ = (id) => document.getElementById(id);
  const TOP = [1.4, 1.25, 1.5], WOMEN = [0.68, 0.72, 0.73];
  const state = { unit: 'kg', sex: 'men' };

  function draw() {
    document.querySelectorAll('[data-unit]:not(button)').forEach((e) => { e.textContent = state.unit; });
    document.querySelectorAll('button[data-unit]').forEach((e) => e.setAttribute('aria-pressed', e.dataset.unit === state.unit));
    document.querySelectorAll('button[data-sex]').forEach((e) => e.setAttribute('aria-pressed', e.dataset.sex === state.sex));
    if ($('score')) {
      const w = parseFloat($('w').value), r = Number($('r').value), b = parseFloat($('b').value);
      const ok = w > 0 && b > 0 && Number.isInteger(r) && r >= 1 && r <= 12;
      const max = r === 1 ? w : w * (1 + r / 30);
      $('score').textContent = ok ? (max / b).toFixed(2) : '–';
      $('max').textContent = ok ? Math.round(max) + ' ' + state.unit : 'Check your numbers';
      $('kind').textContent = ok ? (r === 1 ? 'Real max' : 'Estimated max') : 'Use 1 to 12 reps';
    }
    if ($('bw')) {
      const b = parseFloat($('bw').value);
      document.querySelectorAll('[data-page]').forEach((e) => {
        const p = Number(e.dataset.page), share = state.sex === 'women' ? WOMEN[p] : 1;
        e.textContent = b > 0 ? Math.round((TOP[p] - 0.05 * (15 - e.dataset.level)) * share * b) + ' ' + state.unit : '–';
      });
    }
  }

  document.addEventListener('input', draw);
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-unit], button[data-sex]');
    if (!button) return;
    if (button.dataset.sex) state.sex = button.dataset.sex;
    if (button.dataset.unit && button.dataset.unit !== state.unit) {
      state.unit = button.dataset.unit;
      const by = state.unit === 'lb' ? 2.20462262 : 0.45359237;
      ['w', 'b', 'bw'].map($).filter((e) => e && e.value).forEach((e) => { e.value = Math.round(e.value * by * 10) / 10; });
    }
    draw();
  });
  draw();
})();
