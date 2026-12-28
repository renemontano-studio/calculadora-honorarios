import { YEARS, rateFor, defaultYear, fromGross, fromNet, parseAmount, formatCLP, formatRate } from './calc.js';

const STORE_KEY = 'calc-honorarios-v1';
const $ = (id) => document.getElementById(id);

const state = load() ?? { mode: 'gross', year: defaultYear(), amount: 0 };
if (!YEARS.includes(state.year)) state.year = defaultYear();

const yearSelect = $('year');
for (const y of YEARS) {
  const opt = document.createElement('option');
  opt.value = String(y);
  opt.textContent = `${y} · ${formatRate(rateFor(y))}`;
  yearSelect.append(opt);
}

const ratesBody = $('rates');
for (const y of YEARS) {
  const r = rateFor(y);
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${y}</td><td>${formatRate(r)}</td><td>${formatCLP(fromGross(1_000_000, r).net)}</td>`;
  ratesBody.append(tr);
}

const input = $('amount');

function compute() {
  const rate = rateFor(state.year);
  return state.mode === 'gross' ? fromGross(state.amount, rate) : fromNet(state.amount, rate);
}

function render() {
  for (const b of document.querySelectorAll('[data-mode]')) {
    b.setAttribute('aria-checked', String(b.dataset.mode === state.mode));
  }
  yearSelect.value = String(state.year);
  $('amount-label').textContent = state.mode === 'gross' ? 'Monto bruto de la boleta' : 'Monto líquido que quieres recibir';
  if (document.activeElement !== input) input.value = state.amount ? formatCLP(state.amount) : '';

  const r = compute();
  $('out-gross').textContent = formatCLP(r.gross);
  $('out-rate').textContent = formatRate(r.rate);
  $('out-withholding').textContent = '−' + formatCLP(r.withholding);
  $('out-net').textContent = formatCLP(r.net);
  document.querySelector('.line:first-child').classList.toggle('answer', state.mode === 'net');
  document.querySelector('.line.total').classList.toggle('answer', state.mode === 'gross');
  save();
}

for (const b of document.querySelectorAll('[data-mode]')) {
  b.addEventListener('click', () => {
    state.mode = b.dataset.mode;
    render();
    input.focus();
  });
}

yearSelect.addEventListener('change', () => {
  state.year = Number(yearSelect.value);
  render();
});

input.addEventListener('input', () => {
  state.amount = parseAmount(input.value);
  const formatted = state.amount ? formatCLP(state.amount) : '';
  if (input.value !== formatted) {
    input.value = formatted;
    input.setSelectionRange(formatted.length, formatted.length);
  }
  render();
});

input.addEventListener('blur', render);

$('copy').addEventListener('click', async () => {
  const r = compute();
  const text = `Boleta de honorarios ${state.year}\nBruto: ${formatCLP(r.gross)}\nRetención ${formatRate(r.rate)}: ${formatCLP(r.withholding)}\nLíquido: ${formatCLP(r.net)}`;
  try {
    await navigator.clipboard.writeText(text);
    $('copied').textContent = 'Copiado';
  } catch {
    $('copied').textContent = 'No se pudo copiar';
  }
  setTimeout(() => ($('copied').textContent = ''), 2000);
});

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && (s.mode === 'gross' || s.mode === 'net') && Number.isFinite(s.year) && Number.isFinite(s.amount)) return s;
  } catch {}
  return null;
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {}
}

render();
