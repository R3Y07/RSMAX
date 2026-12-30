// The two calculators, with the same rules as the app: Epley estimate, and rank targets of 0.05 x bodyweight a step.
(() => {
  const $ = (id) => document.getElementById(id);
  const TOP = [1.4, 1.25, 1.5], WOMEN = [0.68, 0.72, 0.73];
  const state = { unit: 'kg', sex: 'men' };
  // Example weight in kg for 5 reps of each lift. What a visitor types is kept for each lift until they leave.
  const sets = Object.fromEntries(Object.entries({
    chest: 72, row: 68, ohp: 45, pulldown: 70, crunch: 58, backext: 62, rot: 40, legext: 80, legcurl: 55,
    hipab: 60, hipad: 65, press1: 32, row1: 34, legext1: 38, legcurl1: 26,
  }).map(([lift, w]) => [lift, { w: String(w), r: '5' }]));
  const counts = (lift) => (lift === 'rot' ? 'Counts towards your core score, and is compared with your other side.'
    : /1$/.test(lift) ? `Compared with your other ${/^leg/.test(lift) ? 'leg' : 'arm'} on the left and right page.`
      : `Counts towards your ${$('lift').selectedOptions[0].parentNode.label.toLowerCase()} score.`);
  const keep = () => { if ($('lift')) sets[$('lift').value] = { w: $('w').value, r: $('r').value }; };

  function draw() {
    document.querySelectorAll('[data-unit]:not(button)').forEach((e) => { e.textContent = state.unit; });
    document.querySelectorAll('button[data-unit]').forEach((e) => e.setAttribute('aria-pressed', e.dataset.unit === state.unit));
    document.querySelectorAll('button[data-sex]').forEach((e) => e.setAttribute('aria-pressed', e.dataset.sex === state.sex));
    if ($('score')) {
      $('counts').textContent = counts($('lift').value);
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

  document.addEventListener('input', (event) => {
    if (event.target.id === 'lift') {
      $('w').value = sets[event.target.value].w;
      $('r').value = sets[event.target.value].r;
    } else keep();
    draw();
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-unit], button[data-sex]');
    if (!button) return;
    if (button.dataset.sex) state.sex = button.dataset.sex;
    if (button.dataset.unit && button.dataset.unit !== state.unit) {
      state.unit = button.dataset.unit;
      const by = state.unit === 'lb' ? 2.20462262 : 0.45359237;
      const convert = (v) => (v ? String(Math.round(v * by * 10) / 10) : v);
      ['b', 'bw'].map($).filter(Boolean).forEach((e) => { e.value = convert(e.value); });
      Object.values(sets).forEach((set) => { set.w = convert(set.w); });
      if ($('w')) $('w').value = sets[$('lift').value].w;
    }
    draw();
  });
  keep();
  draw();
})();
