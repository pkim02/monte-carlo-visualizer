import { COLORS } from './colors';
import { mapRange } from './math';

export function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width: rect.width, height: rect.height };
}

export function clearCanvas(ctx, width, height, color = COLORS.bgCanvas) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, height);
}

export function drawGrid(ctx, width, height, step = 50) {
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

export function drawAxes(ctx, width, height, padding, xRange, yRange, options = {}) {
  const { xLabel, yLabel, tickCount = 5, color = COLORS.axis } = options;
  const plotLeft = padding.left;
  const plotRight = width - padding.right;
  const plotTop = padding.top;
  const plotBottom = height - padding.bottom;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.fillStyle = COLORS.textSecondary;
  ctx.font = '11px Inter, sans-serif';

  // X axis
  ctx.beginPath();
  ctx.moveTo(plotLeft, plotBottom);
  ctx.lineTo(plotRight, plotBottom);
  ctx.stroke();

  // Y axis
  ctx.beginPath();
  ctx.moveTo(plotLeft, plotTop);
  ctx.lineTo(plotLeft, plotBottom);
  ctx.stroke();

  // X ticks
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let i = 0; i <= tickCount; i++) {
    const val = xRange[0] + (xRange[1] - xRange[0]) * (i / tickCount);
    const x = mapRange(val, xRange[0], xRange[1], plotLeft, plotRight);
    ctx.beginPath();
    ctx.moveTo(x, plotBottom);
    ctx.lineTo(x, plotBottom + 4);
    ctx.stroke();
    ctx.fillText(formatTick(val), x, plotBottom + 6);
  }

  // Y ticks
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= tickCount; i++) {
    const val = yRange[0] + (yRange[1] - yRange[0]) * (i / tickCount);
    const y = mapRange(val, yRange[0], yRange[1], plotBottom, plotTop);
    ctx.beginPath();
    ctx.moveTo(plotLeft - 4, y);
    ctx.lineTo(plotLeft, y);
    ctx.stroke();
    ctx.fillText(formatTick(val), plotLeft - 6, y);
  }

  if (xLabel) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(xLabel, (plotLeft + plotRight) / 2, height - 4);
  }
  if (yLabel) {
    ctx.save();
    ctx.translate(10, (plotTop + plotBottom) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }
}

export function drawLine(ctx, points, color, lineWidth = 1.5, dashed = false) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([6, 4]);
  else ctx.setLineDash([]);
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawDot(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawText(ctx, text, x, y, options = {}) {
  const {
    color = COLORS.textPrimary,
    font = '12px Inter, sans-serif',
    align = 'left',
    baseline = 'middle',
  } = options;
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
}

export function drawDashedLine(ctx, x1, y1, x2, y2, color, lineWidth = 1) {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.setLineDash([6, 4]);
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function formatTick(val) {
  if (Math.abs(val) >= 1000) return (val / 1000).toFixed(0) + 'k';
  if (Number.isInteger(val)) return val.toString();
  return val.toFixed(2);
}
