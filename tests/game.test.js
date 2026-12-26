import assert from 'node:assert/strict';
import test from 'node:test';
import { dailyChallenge, measureCut } from '../public/js/game.js';
import { objects } from '../public/js/objects.js';

const square = [[0, 0], [100, 0], [100, 100], [0, 100]];
const vertical = x => [[x, -10], [x, 110]];

test('a quarter cut scores the same in either direction', () => {
  for (const line of [vertical(25), vertical(25).reverse(), vertical(75)]) {
    const { pct, score } = measureCut(square, line, 25);
    assert.equal(pct, 25);
    assert.equal(score, 100);
  }
});

test('diagonal cuts use area, and error costs four points per percentage point', () => {
  const cut = measureCut(square, [[0, 0], [100, 50]], 20);
  assert.equal(cut.pct, 25);
  assert.equal(cut.score, 80);
  assert.equal(measureCut(square, vertical(1), 40).score, 0);
});

test('missing and grazing the object do not consume a cut', () => {
  assert.equal(measureCut(square, vertical(-1), 25), null);
  assert.equal(measureCut(square, vertical(100), 25), null);
});

test('every illustrated object supports the opening cut', () => {
  for (const { outline } of objects) {
    const { pct } = measureCut(outline, [[-95, -105], [-55, 110]], 25);
    assert.ok(pct > 0 && pct <= 50);
  }
});

test('daily targets stay consistent throughout the local day', () => {
  const morning = dailyChallenge(new Date(2026, 11, 26, 0, 1));
  const evening = dailyChallenge(new Date(2026, 11, 26, 23, 59));
  const nextDay = dailyChallenge(new Date(2026, 11, 27));
  for (const round of objects.keys()) {
    assert.equal(morning.target(round), evening.target(round));
    assert.notEqual(morning.target(round), nextDay.target(round));
  }
});
