import { useRef, useEffect } from 'react';
import { setupCanvas, clearCanvas } from '../../../utils/canvasHelpers';
import { COLORS } from '../../../utils/colors';
import { mapRange } from '../../../utils/math';

/**
 * PiCanvas draws the dart board:
 *  - Dark square background
 *  - Dashed inscribed circle (radius = 1 in simulation coords)
 *  - Accumulated dots: blue if inside the circle, red if outside
 *
 * It runs its own requestAnimationFrame draw loop so dot rendering
 * stays smooth and decoupled from React re-renders.
 */
export function PiCanvas({ pointsRef }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // --- Draw loop ---
    const draw = () => {
      const { ctx, width, height } = setupCanvas(canvas);

      // 1. Clear background
      clearCanvas(ctx, width, height, COLORS.bgCanvas);

      // Mapping helpers: simulation [-1, 1] -> canvas pixels
      // Leave a small padding so dots at edges are visible
      const pad = 8;
      const toX = (sx) => mapRange(sx, -1, 1, pad, width - pad);
      const toY = (sy) => mapRange(sy, -1, 1, pad, height - pad);

      // 2. Draw the bounding square
      ctx.strokeStyle = COLORS.textMuted;
      ctx.lineWidth = 1;
      ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

      // 3. Draw the inscribed circle (dashed)
      const cx = width / 2;
      const cy = height / 2;
      const radius = (width - pad * 2) / 2; // circle fills the square
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = COLORS.textSecondary;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // 4. Draw all accumulated dots
      const points = pointsRef.current;
      const count = points.length;
      const useRect = count > 5000; // switch to fillRect for performance

      if (useRect) {
        // Batch by color for fewer state switches
        ctx.fillStyle = COLORS.blue;
        for (let i = 0; i < count; i++) {
          if (points[i].inside) {
            const px = toX(points[i].x);
            const py = toY(points[i].y);
            ctx.fillRect(px - 1, py - 1, 2, 2);
          }
        }
        ctx.fillStyle = COLORS.red;
        for (let i = 0; i < count; i++) {
          if (!points[i].inside) {
            const px = toX(points[i].x);
            const py = toY(points[i].y);
            ctx.fillRect(px - 1, py - 1, 2, 2);
          }
        }
      } else {
        // Small count — draw nice circles
        for (let i = 0; i < count; i++) {
          const { x, y, inside } = points[i];
          const px = toX(x);
          const py = toY(y);
          ctx.fillStyle = inside ? COLORS.blue : COLORS.red;
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(rafRef.current);
  }, [pointsRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pi-canvas"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
