import { createBoard } from './board.js';
import { dailyChallenge, loadResults, measureCut, saveResults } from './game.js';
import { objects } from './objects.js';

import { dailyLineup, practiceDealer, roundsPerSet } from './lineups.js';
import { setupTheme } from './theme.js';

const element = id => document.getElementById(id);
const board = createBoard(document.querySelector('canvas'));
const today = new Date();
const challenge = dailyChallenge(today);
const legacyKey = 'offcut-v1-' + challenge.day;
const oldResults = loadResults(legacyKey, roundsPerSet);
// Finish a previously started edition against its original objects and targets.
const storageKey = oldResults.length ? legacyKey : 'offcut-v2-' + challenge.day;
const dailyObjects = oldResults.length
  ? objects.slice(0, roundsPerSet)
  : dailyLineup(objects, challenge.dayNumber);
const dealPractice = practiceDealer(objects);
const lastRound = roundsPerSet - 1;

function newSession(cards, results = []) {
  return {
    cards, results,
    round: Math.min(results.length, lastRound),
    phase: results.length === roundsPerSet ? 'complete' : 'aim',
    cut: null,
    line: null,
  };
}

const daily = newSession(
  dailyObjects.map((object, i) => ({ object, target: challenge.target(i) })),
  loadResults(storageKey, roundsPerSet),
);
let practice;
let session = daily;

function switchMode(next) {
  if (session === next) return;
  session.line = board.line;
  session = next;
  board.resetAim();
  element('recap').open = false;
  render();
}

function playPractice() {
  practice ??= newSession(dealPractice());
  switchMode(practice);
}

element('daily').addEventListener('click', () => switchMode(daily));
element('practice').addEventListener('click', playPractice);
setupTheme(element('theme'));

element('date').textContent = today.toLocaleDateString('en-US', {
  weekday: 'short', month: 'short', day: 'numeric',
});

function totalScore() {
  return session.results.reduce((sum, result) => sum + result.score, 0);
}

function render() {
  const { round, phase, cut, results, cards } = session;
  const { object, target } = cards[round];
  const isDaily = session === daily;
  element('daily').setAttribute('aria-pressed', String(isDaily));
  element('practice').setAttribute('aria-pressed', String(!isDaily));
  element('tally').textContent = totalScore() + ' pts';
  element('alternate').hidden = phase === 'result';
  element('alternate').textContent = phase === 'complete'
    ? (isDaily ? 'Play practice →' : 'Back to daily →')
    : '↺  Reset aim';
  element('recap').hidden = phase !== 'complete';
  const index = String(round + 1).padStart(2, '0');
  const progress = cards.map((_, i) => {
    const mark = document.createElement('i');
    if (i < results.length) mark.className = 'on';
    else if (i === round) mark.className = 'current';
    return mark;
  });
  element('steps').replaceChildren(...progress);
  element('round').textContent = 'Round ' + index + ' / 05';
  element('spec').textContent = 'Cutting mat / ' + index;
  element('item').textContent = 'Fig. ' + index + ' — ' + object.name;

  if (phase === 'complete') {
    element('round').textContent = 'Challenge complete';
    element('title').textContent = isDaily ? 'Daily score' : 'Practice score';
    element('number').textContent = totalScore();
    element('copy').textContent = isDaily
      ? 'Out of 500 points. Try more objects in practice while you wait for tomorrow.'
      : 'Out of 500 points. Deal another five objects to keep playing.';
    element('scores').replaceChildren(...results.map((result, i) => {
      const row = document.createElement('li');
      const label = document.createElement('strong');
      label.textContent = cards[i].object.name;
      row.append(label, document.createElement('br'),
        `Target ${cards[i].target}% · Cut ${result.pct}% · ${result.score} pts`);
      return row;
    }));
    element('go').textContent = isDaily ? 'Share score ↗' : 'Deal another set →';
    element('hint').textContent = 'Set complete';
  } else {
    const revealed = phase === 'result';
    const unit = document.createElement('small');
    unit.textContent = '%';
    element('number').replaceChildren(String(revealed ? cut.pct : target), unit);
    element('title').textContent = revealed ? 'You cut' : 'Cut off';
    element('copy').textContent = revealed
      ? `Target ${target}%. You earned ${cut.score} of 100 points.`
      : 'Make the smaller piece this share of the object.';
    element('hint').textContent = revealed ? 'Cut recorded' : '↗  Drag to aim your cut';
    element('go').textContent = '✂  Make the cut';
    if (revealed) element('go').textContent = round === lastRound ? 'See daily score →' : 'Next object →';
  }
  board.show(object, phase === 'aim', cut?.piece, session.line);
  session.line = null;
}

async function shareScore() {
  const tiles = daily.results.map(({ score }) => {
    if (score >= 90) return '🟩';
    if (score >= 65) return '🟨';
    return '🟧';
  });
  const text = [`Offcut · ${challenge.day}`, `${totalScore()}/500`, tiles.join('')].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    element('go').textContent = 'Score copied ✓';
  } catch {
    element('mt').textContent = 'Share your score';
    element('instructions').hidden = true;
    element('share-text').hidden = false;
    element('share-text').textContent = text;
    element('modal').showModal();
  }
}

element('go').addEventListener('click', () => {
  if (session.phase === 'complete') {
    if (session === daily) shareScore();
    else {
      practice = newSession(dealPractice());
      switchMode(practice);
    }
    return;
  }
  if (session.phase === 'aim') {
    const { object, target } = session.cards[session.round];
    const cut = measureCut(object.outline, board.line, target);
    if (!cut) {
      element('hint').textContent = 'Aim through the object';
      return;
    }
    session.cut = cut;
    session.results.push({ pct: cut.pct, score: cut.score });
    if (session === daily) saveResults(storageKey, daily.results);
    session.phase = 'result';
  } else {
    session.cut = null;
    session.phase = session.round === lastRound ? 'complete' : 'aim';
    if (session.phase === 'aim') session.round++;
  }
  render();
});

element('alternate').addEventListener('click', () => {
  if (session.phase === 'complete') {
    if (session === daily) playPractice();
    else switchMode(daily);
  } else {
    board.resetAim();
    element('hint').textContent = 'Aim reset';
  }
});

document.querySelector('canvas').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.repeat) {
    event.preventDefault();
    element('go').click();
  }
});

element('help').addEventListener('click', () => {
  element('mt').textContent = 'How to play';
  element('instructions').hidden = false;
  element('share-text').hidden = true;
  element('modal').showModal();
});
element('close').addEventListener('click', () => element('modal').close());
render();
