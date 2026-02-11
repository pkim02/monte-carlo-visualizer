import { useRef, useEffect } from 'react';
import { setupCanvas, clearCanvas, drawDot, drawLine, drawText } from '../../../utils/canvasHelpers';
import { COLORS } from '../../../utils/colors';
import { mapRange } from '../../../utils/math';

export function WalkCanvas({ walkersRef }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const { ctx, width, height } = setupCanvas(canvas);
      clearCanvas(ctx, width, height, COLORS.bgCanvas);

      const walkers = walkersRef.current;

      // --- Compute bounding box of all walker positions ---
      let minX = -50;
      let maxX = 50;
      let minY = -50;
      let maxY = 50;

      for (let i = 0; i < walkers.length; i++) {
        const path = walkers[i].path;
        for (let j = 0; j < path.length; j++) {
          const p = path[j];
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
      }

      // Add 20% padding
      const rangeX = maxX - minX || 100;
      const rangeY = maxY - minY || 100;
      const padX = rangeX * 0.2;
      const padY = rangeY * 0.2;
      minX -= padX;
      maxX += padX;
      minY -= padY;
      maxY += padY;

      // Keep aspect ratio square so paths aren't distorted
      const aspect = width / height;
      const worldW = maxX - minX;
      const worldH = maxY - minY;
      const worldAspect = worldW / worldH;

      if (worldAspect > aspect) {
        // World is wider — expand Y
        const newH = worldW / aspect;
        const centerY = (minY + maxY) / 2;
        minY = centerY - newH / 2;
        maxY = centerY + newH / 2;
      } else {
        // World is taller — expand X
        const newW = worldH * aspect;
        const centerX = (minX + maxX) / 2;
        minX = centerX - newW / 2;
        maxX = centerX + newW / 2;
      }

      // --- Helper: world coords to canvas coords ---
      const toCanvasX = (wx) => mapRange(wx, minX, maxX, 0, width);
      const toCanvasY = (wy) => mapRange(wy, minY, maxY, height, 0); // flip Y

      // --- Draw subtle grid ---
      drawWorldGrid(ctx, width, height, minX, maxX, minY, maxY, toCanvasX, toCanvasY);

      // --- Draw origin crosshair ---
      const ox = toCanvasX(0);
      const oy = toCanvasY(0);

      ctx.strokeStyle = COLORS.axis;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ox, 0);
      ctx.lineTo(ox, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, oy);
      ctx.lineTo(width, oy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Small dot at origin
      drawDot(ctx, ox, oy, 3, COLORS.textMuted);

      // --- Draw walker paths ---
      for (let i = 0; i < walkers.length; i++) {
        const walker = walkers[i];
        const path = walker.path;
        if (path.length < 2) continue;

        // Build screen-space points
        const screenPoints = [];
        for (let j = 0; j < path.length; j++) {
          screenPoints.push({
            x: toCanvasX(path[j].x),
            y: toCanvasY(path[j].y),
          });
        }

        // Draw path line with opacity
        ctx.globalAlpha = 0.7;
        drawLine(ctx, screenPoints, walker.color, 1.5);
        ctx.globalAlpha = 1.0;

        // Draw current position as larger dot
        const last = screenPoints[screenPoints.length - 1];
        drawDot(ctx, last.x, last.y, 4, walker.color);
      }

      // --- Label: step count in top-left ---
      if (walkers.length > 0 && walkers[0].path.length > 1) {
        const steps = walkers[0].path.length - 1;
        drawText(ctx, `Steps: ${steps}`, 12, 20, {
          color: COLORS.textSecondary,
          font: '13px Inter, sans-serif',
        });
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(animFrameRef.current);
  }, [walkersRef]);

  return (
    <canvas
      ref={canvasRef}
      className="walk-canvas"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

// --- Draw a world-space grid that adapts to zoom level ---
function drawWorldGrid(ctx, width, height, minX, maxX, minY, maxY, toCanvasX, toCanvasY) {
  const worldW = maxX - minX;

  // Choose a nice grid step based on visible world range
  const rawStep = worldW / 10;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;
  let gridStep;
  if (normalized < 2) gridStep = magnitude;
  else if (normalized < 5) gridStep = 2 * magnitude;
  else gridStep = 5 * magnitude;

  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;

  // Vertical lines
  const startX = Math.floor(minX / gridStep) * gridStep;
  for (let wx = startX; wx <= maxX; wx += gridStep) {
    const sx = toCanvasX(wx);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, height);
    ctx.stroke();
  }

  // Horizontal lines
  const startY = Math.floor(minY / gridStep) * gridStep;
  for (let wy = startY; wy <= maxY; wy += gridStep) {
    const sy = toCanvasY(wy);
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(width, sy);
    ctx.stroke();
  }
}
