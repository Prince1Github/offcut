function label(ctx, text, x, y, size, font = "Arial", weight = "bold") {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(text, x, y);
}

export function tracePolygon(ctx, vertices) {
  ctx.beginPath();
  ctx.moveTo(...vertices[0]);
  for (const point of vertices.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
}

export function drawTicket(ctx) {
  ctx.strokeRect(-160, -75, 320, 150);
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(99, -74);
  ctx.lineTo(99, 74);
  ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, '★   OFFCUT PICTURE HOUSE', -144, -48, 10, 'monospace');
  label(ctx, 'ADMIT', -145, 4, 57, 'Georgia');
  label(ctx, 'ONE', -144, 51, 55, 'Georgia');
  label(ctx, '★', 24, 45, 39);
  label(ctx, 'EVENING SHOW     /     01', -143, 67, 9, 'monospace');
  for (let bar = 0; bar < 31; bar++) {
    ctx.fillRect(110, -63 + bar * 3.1, 38, 1 + (bar * 7 % 3) * 0.5);
  }
  ctx.save();
  ctx.translate(143, 64);
  ctx.rotate(-Math.PI/2);
  label(ctx, 'NO. 00481', 0, 0, 8, 'monospace');
  ctx.restore();
}

export function drawTag(ctx) {
  ctx.beginPath();
  ctx.arc(-124, 0, 8, 0, 7);
  ctx.stroke();
  label(ctx, 'OFFCUT AIRWAYS', -88, -49, 12, 'monospace');
  label(ctx, 'HND', -90, 19, 62);
  label(ctx, 'TOKYO  /  BAGGAGE CLAIM', -87, 52, 12, 'monospace');
  ctx.strokeRect(-96, -70, 224, 140);
}

export function drawPhoto(ctx) {
  ctx.fillStyle = '#e09c70';
  ctx.fillRect(-94, -94, 188, 157);
  ctx.fillStyle = '#fff1bc';
  ctx.beginPath();
  ctx.arc(43, -55, 19, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#517985';
  tracePolygon(ctx, [[-94, 15], [-42, -39], [5, 5], [38, -21], [94, 17], [94, 63], [-94, 63]]);
  ctx.fill();
  ctx.fillStyle = '#36585c';
  tracePolygon(ctx, [[-94, 39], [-18, 3], [94, 40], [94, 63], [-94, 63]]);
  ctx.fill();
  label(ctx, 'Field trip, 1987', -81, 96, 20, 'Georgia', 'italic');
}

export function drawSleeve(ctx) {
  ctx.strokeRect(-97, -48, 196, 99);
  label(ctx, 'FRESHLY BREWED', -72, -25, 12, 'monospace');
  label(ctx, 'Roast', -80, 23, 55, 'Georgia');
  label(ctx, 'HOUSE BLEND', -49, 43, 11, 'monospace');
}

export function drawStamp(ctx) {
  ctx.strokeRect(-110, -76, 220, 152);
  label(ctx, 'OFFCUT POST', -94, -48, 16, 'monospace');
  label(ctx, '✺', -92, 41, 86, 'Georgia');
  label(ctx, '25', 29, 35, 51, 'Georgia');
  label(ctx, 'BOTANICAL SERIES', -94, 65, 12, 'monospace');
}
