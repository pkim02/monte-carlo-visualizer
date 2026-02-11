import { useRef, useEffect } from 'react';
import {
  setupCanvas,
  clearCanvas,
  drawAxes,
  drawLine,
  drawDot,
  drawDashedLine,
  drawText,
} from '../../../utils/canvasHelpers';
import { COLORS } from '../../../utils/colors';
import { mapRange } from '../../../utils/math';

/**
 * BirthdayGraph draws the probability curve:
 *  - Theoretical curve as a dashed white line (pre-computed, always visible)
 *  - Empirical results as solid blue dots + line, appearing progressively
 *  - Horizontal dashed line at y = 0.5
 *  - Vertical dashed line at x = 23 with annotation
 *
 * Runs its own requestAnimationFrame draw loop so it stays smooth
 * and decoupled from React re-renders.
 */
export function BirthdayGraph({ resultsRef, theoreticalCurve, maxGroupSize }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const padding = { top: 24, right: 24, bottom: 40, left: 50 };
    const xRange = [2, maxGroupSize];
    const yRange = [0, 1];

    const draw = () => {
      const { ctx, width, height } = setupCanvas(canvas);

      // 1. Clear
      clearCanvas(ctx, width, height, COLORS.bgCanvas);

      // Plot area bounds
      const plotLeft = padding.left;
      const plotRight = width - padding.right;
      const plotTop = padding.top;
      const plotBottom = height - padding.bottom;

      // Mapping helpers
      const toX = (groupSize) => mapRange(groupSize, xRange[0], xRange[1], plotLeft, plotRight);
      const toY = (prob) => mapRange(prob, yRange[0], yRange[1], plotBottom, plotTop);

      // 2. Draw axes with labels
      drawAxes(ctx, width, height, padding, xRange, yRange, {
        xLabel: 'Group Size',
        yLabel: 'P(collision)',
        tickCount: 6,
      });

      // 3. Horizontal dashed line at y = 0.5
      const y50 = toY(0.5);
      drawDashedLine(ctx, plotLeft, y50, plotRight, y50, COLORS.yellow, 1);
      drawText(ctx, '50%', plotRight + 2, y50, {
        color: COLORS.yellow,
        font: '10px Inter, sans-serif',
        align: 'left',
        baseline: 'middle',
      });

      // 4. Vertical dashed line at x = 23
      const x23 = toX(23);
      drawDashedLine(ctx, x23, plotTop, x23, plotBottom, COLORS.orange, 1);
      drawText(ctx, '23 people', x23, plotTop - 6, {
        color: COLORS.orange,
        font: '11px Inter, sans-serif',
        align: 'center',
        baseline: 'bottom',
      });

      // 5. Draw theoretical curve (dashed white line)
      const theoreticalPoints = theoreticalCurve.map((d) => ({
        x: toX(d.groupSize),
        y: toY(d.probability),
      }));
      drawLine(ctx, theoreticalPoints, COLORS.textPrimary, 1.5, true);

      // 6. Draw empirical results (solid blue dots + connecting line)
      const results = resultsRef.current;
      if (results.length > 0) {
        const empiricalPoints = results.map((d) => ({
          x: toX(d.groupSize),
          y: toY(d.empirical),
        }));

        // Connecting line
        drawLine(ctx, empiricalPoints, COLORS.blue, 2);

        // Individual dots
        for (const pt of empiricalPoints) {
          drawDot(ctx, pt.x, pt.y, 3, COLORS.blue);
        }
      }

      // 7. Legend
      const legendX = plotLeft + 12;
      const legendY = plotTop + 10;

      // Theoretical legend
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = COLORS.textPrimary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY);
      ctx.lineTo(legendX + 24, legendY);
      ctx.stroke();
      ctx.setLineDash([]);
      drawText(ctx, 'Theoretical', legendX + 30, legendY, {
        color: COLORS.textSecondary,
        font: '11px Inter, sans-serif',
        align: 'left',
        baseline: 'middle',
      });

      // Empirical legend
      const legendY2 = legendY + 16;
      ctx.strokeStyle = COLORS.blue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY2);
      ctx.lineTo(legendX + 24, legendY2);
      ctx.stroke();
      drawDot(ctx, legendX + 12, legendY2, 3, COLORS.blue);
      drawText(ctx, 'Empirical', legendX + 30, legendY2, {
        color: COLORS.textSecondary,
        font: '11px Inter, sans-serif',
        align: 'left',
        baseline: 'middle',
      });

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(rafRef.current);
  }, [resultsRef, theoreticalCurve, maxGroupSize]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
