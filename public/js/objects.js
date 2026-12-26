import { drawTicket, drawTag, drawPhoto, drawSleeve, drawStamp } from './artwork.js';

import { collection } from './collection.js';

function ticketOutline() {
  const rightEdge = [];
  for (let step = 0; step <= 20; step++) {
    const angle = -Math.PI / 2 + step * Math.PI / 20;
    rightEdge.push([170 - 16 * Math.cos(angle), 16 * Math.sin(angle)]);
  }
  const leftEdge = rightEdge.map(([x, y]) => [-x, -y]);
  return [[-170, -85], [170, -85], ...rightEdge, [170, 85], [-170, 85], ...leftEdge];
}

function stampOutline() {
  const top = [];
  for (let x = -125; x < 125; x += 25) {
    top.push([x, -93], [x + 6, -93], [x + 10, -87], [x + 16, -87], [x + 20, -93]);
  }
  top.push([125, -93]);
  return [...top, ...top.map(([x, y]) => [-x, -y])];
}

// Drawing and scoring share these outlines in object-local coordinates.
export const objects = [
  { name: 'Admit one', color: '#ffc950', outline: ticketOutline(), draw: drawTicket },
  {
    name: 'Luggage tag', color: '#ff9677', draw: drawTag,
    outline: [[-157, -44], [-110, -91], [150, -91], [150, 91], [-110, 91], [-157, 44]],
  },
  {
    name: 'Instant film', color: '#fcf3dc', draw: drawPhoto,
    outline: [[-107, -108], [107, -108], [107, 117], [-107, 117]],
  },
  {
    name: 'Coffee sleeve', color: '#d4ae80', draw: drawSleeve,
    outline: [[-151, -89], [150, -67], [112, 88], [-110, 69]],
  },
  { name: 'Postage stamp', color: '#c6c48a', outline: stampOutline(), draw: drawStamp },
  ...collection,
];
