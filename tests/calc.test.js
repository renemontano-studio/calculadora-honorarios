import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RATES, rateFor, defaultYear, fromGross, fromNet, parseAmount, formatCLP, formatRate } from '../public/calc.js';

test('rates follow the Ley 21.133 schedule', () => {
  assert.deepEqual(RATES, { 2025: 0.145, 2026: 0.1525, 2027: 0.16, 2028: 0.17 });
});

test('years outside the table clamp to the nearest year', () => {
  assert.equal(rateFor(2020), 0.145);
  assert.equal(rateFor(2035), 0.17);
  assert.equal(defaultYear(new Date(2026, 11, 27)), 2026);
  assert.equal(defaultYear(new Date(2027, 0, 1)), 2027);
  assert.equal(defaultYear(new Date(2031, 5, 1)), 2028);
});

test('gross to net rounds withholding to the peso', () => {
  assert.deepEqual(fromGross(555_555, 0.1525), { gross: 555_555, withholding: 84_722, net: 470_833, rate: 0.1525 });
  assert.deepEqual(fromGross(555_555, 0.16), { gross: 555_555, withholding: 88_889, net: 466_666, rate: 0.16 });
  assert.equal(fromGross(1_000_000, 0.16).net, 840_000);
});

test('net to gross returns the smallest gross that reaches the net', () => {
  for (const rate of Object.values(RATES)) {
    for (const net of [1, 7, 100_000, 466_666, 840_000, 1_234_567, 3_333_333]) {
      const r = fromNet(net, rate);
      assert.ok(r.net >= net, `net ${net} at ${rate}`);
      const below = fromGross(r.gross - 1, rate);
      assert.ok(below.net < net, `gross ${r.gross} is not minimal for ${net} at ${rate}`);
    }
  }
  assert.equal(fromNet(840_000, 0.16).gross, 1_000_000);
});

test('zero and negative inputs give zero', () => {
  assert.equal(fromNet(0, 0.16).gross, 0);
  assert.equal(fromGross(-5, 0.16).net, 0);
});

test('parses Chilean formatted amounts', () => {
  assert.equal(parseAmount('$1.234.567'), 1_234_567);
  assert.equal(parseAmount('500000'), 500_000);
  assert.equal(parseAmount('1.000,75'), 1_000);
  assert.equal(parseAmount(''), 0);
  assert.equal(parseAmount('abc'), 0);
});

test('formats pesos and rates', () => {
  assert.equal(formatCLP(1_234_567), '$1.234.567');
  assert.equal(formatRate(0.16), '16%');
  assert.equal(formatRate(0.1525), '15,25%');
});
