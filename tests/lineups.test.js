import test from 'node:test';
import assert from 'node:assert/strict';
import { objects } from '../public/js/objects.js';
import { dailyLineup, practiceDealer } from '../public/js/lineups.js';

test('the daily edition is deterministic and deals the full collection every three-day cycle', () => {
  const day = 21000;
  const sets = [0, 1, 2].map(offset => dailyLineup(objects, day + offset));
  assert.deepEqual(sets[0], dailyLineup(objects, day));
  assert.deepEqual(new Set(sets.flat()), new Set(objects));
  assert.ok(sets.every(cards => cards.length === 5));
});

test('practice deals all prints before reshuffling and always has another set', () => {
  const deal = practiceDealer(objects);
  for (let cycle = 0; cycle < 4; cycle++) {
    const cards = [...deal(), ...deal(), ...deal()];
    assert.equal(new Set(cards.map(card => card.object)).size, 15);
    assert.ok(cards.every(card => card.target >= 15 && card.target <= 46));
  }
});
