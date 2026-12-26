export const roundsPerSet = 5;

// The seed gives everyone on the same calendar day the same shuffled deck.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffle(items, random) {
  const deck = items.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function dailyLineup(objects, dayNumber) {
  const setsPerDeck = Math.floor(objects.length / roundsPerSet);
  const deckNumber = Math.floor(dayNumber / setsPerDeck);
  const offset = (dayNumber % setsPerDeck) * roundsPerSet;
  const random = seededRandom(Math.imul(deckNumber, 2654435761));
  return shuffle(objects, random).slice(offset, offset + roundsPerSet);
}

export function practiceDealer(objects, random = Math.random) {
  let deck = [];
  return () => {
    if (deck.length < roundsPerSet) deck = shuffle(objects, random);
    return deck.splice(0, roundsPerSet).map(object => ({
      object,
      target: 15 + Math.floor(random() * 32),
    }));
  };
}
