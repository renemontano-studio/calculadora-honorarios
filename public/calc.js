// Withholding rules for Chilean "boletas de honorarios" (Ley 21.133 schedule, published by the SII).
// Pure functions only: the page script imports them and tests cover every rule.

export const RATES = Object.freeze({
  2025: 0.145,
  2026: 0.1525,
  2027: 0.16,
  2028: 0.17,
});

export const YEARS = Object.keys(RATES).map(Number);

/** Rate for a year; years outside the table clamp to the nearest one. */
export function rateFor(year) {
  const y = Math.min(Math.max(Math.trunc(year), YEARS[0]), YEARS[YEARS.length - 1]);
  return RATES[y];
}

/** Default year shown on load: the current calendar year, clamped to the table. */
export function defaultYear(date = new Date()) {
  const y = date.getFullYear();
  return Math.min(Math.max(y, YEARS[0]), YEARS[YEARS.length - 1]);
}

/** Withholding is rounded to the whole peso. */
export function withholding(gross, rate) {
  return Math.round(gross * rate);
}

/** From the gross amount written on the boleta to what the issuer receives. */
export function fromGross(gross, rate) {
  const g = Math.max(0, Math.round(gross));
  const w = withholding(g, rate);
  return { gross: g, withholding: w, net: g - w, rate };
}

/**
 * Smallest gross amount whose net (after rounded withholding) is at least `net`.
 * This is what to write on the boleta to receive a given amount.
 */
export function fromNet(net, rate) {
  const target = Math.max(0, Math.round(net));
  if (target === 0) return fromGross(0, rate);
  let g = Math.round(target / (1 - rate));
  while (g - withholding(g, rate) < target) g += 1;
  while (g > 0 && g - 1 - withholding(g - 1, rate) >= target) g -= 1;
  return fromGross(g, rate);
}

/** Parses Chilean-formatted input like "$1.234.567" or "1234567" into an integer. */
export function parseAmount(text) {
  const digits = String(text ?? '').split(',')[0].replace(/\D/g, '');
  if (!digits) return 0;
  return Math.min(Number(digits), 999_999_999_999);
}

const CLP = new Intl.NumberFormat('es-CL');

/** Formats an integer amount as "$1.234.567". */
export function formatCLP(n) {
  return '$' + CLP.format(Math.round(n));
}

/** Formats a rate as "16%" or "15,25%". */
export function formatRate(rate) {
  return new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 }).format(rate * 100) + '%';
}
