import { tracePolygon } from './artwork.js';

const tilt = -0.115;
const initialLine = () => [[-95, -105], [-55, 110]];

export function createBoard(canvas) {
  const ctx = canvas.getContext('2d');
  let object;
  let piece;
  let editable = true;
  let line = initialLine();
  let drag = null;
  let scale = 1;

  function draw() {
    if (!object) return;
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    scale = Math.min(width / 480, height / 300);
    ctx.setTransform(scale * ratio, 0, 0, scale * ratio, canvas.width / 2, canvas.height / 2);
    ctx.rotate(tilt);

    ctx.save();
    ctx.translate(3, 6);
    tracePolygon(ctx, object.outline);
    ctx.fillStyle = '#50667855';
    ctx.fill();
    ctx.restore();

    tracePolygon(ctx, object.outline);
    ctx.fillStyle = object.color;
    ctx.fill();
    ctx.strokeStyle = '#303128';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = ctx.strokeStyle = '#302f26';
    object.draw(ctx);
    ctx.restore();

    if (piece) {
      tracePolygon(ctx, piece);
      ctx.fillStyle = '#ffffff55';
      ctx.fill();
    }
    if (editable || piece) drawLine();
  }

  function drawLine() {
    const [a, b] = line;
    ctx.save();
    ctx.translate(...a);
    ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    ctx.beginPath();
    ctx.moveTo(-1000, 0);
    ctx.lineTo(1000, 0);
    ctx.strokeStyle = '#fff9e8';
    ctx.lineWidth = 3.6;
    ctx.stroke();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = '#292b25';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function localPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / scale;
    const y = (event.clientY - bounds.top - bounds.height / 2) / scale;
    return [x * Math.cos(tilt) + y * Math.sin(tilt), y * Math.cos(tilt) - x * Math.sin(tilt)];
  }

  canvas.addEventListener('pointerdown', event => {
    if (!editable || !event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = localPoint(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (!editable || !drag || !canvas.hasPointerCapture(event.pointerId)) return;
    const end = localPoint(event);
    if (Math.hypot(end[0] - drag[0], end[1] - drag[1]) > 3) {
      line = [drag, end];
      draw();
    }
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });

  const moves = { ArrowRight: [3, 0], ArrowLeft: [-3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] };
  canvas.addEventListener('keydown', event => {
    if (!editable) return;
    const move = moves[event.key];
    const key = event.key.toLowerCase();
    if (move) {
      line = line.map(([x, y]) => [x + move[0], y + move[1]]);
    } else if (key === 'q' || key === 'e') {
      const angle = key === 'q' ? -0.05 : 0.05;
      const [cx, cy] = line[0].map((value, axis) => (value + line[1][axis]) / 2);
      line = line.map(([x, y]) => [
        cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle),
        cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle),
      ]);
    } else {
      return;
    }
    event.preventDefault();
    draw();
  });

  new ResizeObserver(draw).observe(canvas);
  return {
    get line() { return line; },
    resetAim() {
      line = initialLine();
      draw();
    },
    show(nextObject, canAim, cutPiece, savedLine) {
      if (savedLine) line = savedLine;
      else if (nextObject !== object) line = initialLine();
      object = nextObject;
      editable = canAim;
      piece = cutPiece;
      drag = null;
      draw();
    },
  };
}
