export function dailyChallenge(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const seed = Date.UTC(year, month, day) / 86400000;
  return {
    dayNumber: seed,
    day: date.toLocaleDateString('en-CA'),
    target: round => 17 + ((seed * 13 + round * 19) % 29),
  };
}

function area(vertices) {
  let sum = 0;
  for (let i = 0; i < vertices.length; i++) {
    const [x, y] = vertices[i];
    const [nextX, nextY] = vertices[(i + 1) % vertices.length];
    sum += x * nextY - y * nextX;
  }
  return Math.abs(sum) / 2;
}

function clipToLeft(vertices, [start, end]) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const side = ([x, y]) => dx * (y - start[1]) - dy * (x - start[0]);
  const clipped = [];
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    const from = side(a);
    const to = side(b);
    if (from >= 0) clipped.push(a);
    if ((from < 0) !== (to < 0)) {
      const fraction = from / (from - to);
      clipped.push([a[0] + fraction * (b[0] - a[0]), a[1] + fraction * (b[1] - a[1])]);
    }
  }
  return clipped;
}

export function measureCut(outline, line, target) {
  let piece = clipToLeft(outline, line);
  let percent = 100 * area(piece) / area(outline);
  if (percent > 50) {
    percent = 100 - percent;
    piece = clipToLeft(outline, [line[1], line[0]]);
  }
  if (percent < 0.001) return null;
  const pct = Math.round(percent * 10) / 10;
  const score = Math.max(0, Math.round(100 - 4 * Math.abs(pct - target)));
  return { piece, pct, score };
}

export function loadResults(key, roundCount) {
  try {
    const rows = JSON.parse(localStorage.getItem(key));
    if (!Array.isArray(rows) || rows.length > roundCount) return [];
    const valid = rows.every(row => row && Number.isFinite(row.pct) &&
      row.pct >= 0 && row.pct <= 50 && Number.isInteger(row.score) &&
      row.score >= 0 && row.score <= 100);
    return valid ? rows : [];
  } catch {
    return [];
  }
}

export function saveResults(key, results) {
  try {
    localStorage.setItem(key, JSON.stringify(results));
  } catch {
    // The active game still works when browser storage is unavailable.
  }
}
