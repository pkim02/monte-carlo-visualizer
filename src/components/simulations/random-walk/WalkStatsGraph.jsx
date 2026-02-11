import { useRef, useEffect } from 'react';
import {
  setupCanvas,
  clearCanvas,
  drawAxes,
  drawLine,
  drawText,
  drawDot,
} from '../../../utils/canvasHelpers';
import { COLORS } from '../../../utils/colors';
import { mapRange } from '../../../utils/math';

const PADDING = { top: 20, right: 20, bottom: 36, left: 50 };

export function WalkStatsGraph({ distanceHistoryRef }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const { ctx, width, height } = setupCanvas(canvas);
      clearCanvas(ctx, width, height, COLORS.bgCanvas);

      const history = distanceHistoryRef.current;

      if (history.length < 2) {
        drawText(ctx, 'Distance vs Steps will appear here', width / 2, height / 2, {
          color: COLORS.textMuted,
          font: '13px Inter, sans-serif',
          align: 'center',
        });
        animFrameRef.current = requestAnimationFrame(draw);
        return;
      }

      // --- Determine axis ranges ---
      const maxStep = history[history.length - 1].step;
      let maxDist = 0;
      for (let i = 0; i < history.length; i++) {
        if (history[i].avgDistance > maxDist) maxDist = history[i].avgDistance;
        if (history[i].theoretical > maxDist) maxDist = history[i].theoretical;
      }
      maxDist = Math.max(maxDist, 10); // minimum Y range

      const xRange = [0, maxStep];
      const yRange = [0, maxDist * 1.1];

      // --- Draw axes ---
      drawAxes(ctx, width, height, PADDING, xRange, yRange, {
        xLabel: 'Steps',
        yLabel: 'Distance',
        tickCount: 5,
      });

      const plotLeft = PADDING.left;
      const plotRight = width - PADDING.right;
      const plotTop = PADDING.top;
      const plotBottom = height - PADDING.bottom;

      // --- Helper: data to screen ---
      const toScreenX = (step) => mapRange(step, xRange[0], xRange[1], plotLeft, plotRight);
      const toScreenY = (dist) => mapRange(dist, yRange[0], yRange[1], plotBottom, plotTop);

      // --- Sample points to avoid drawing thousands of segments ---
      const maxPoints = 300;
      const stride = Math.max(1, Math.floor(history.length / maxPoints));

      // Build actual distance points (solid blue)
      const actualPoints = [];
      // Build theoretical points (dashed yellow)
      const theoreticalPoints = [];

      for (let i = 0; i < history.length; i += stride) {
        const entry = history[i];
        actualPoints.push({
          x: toScreenX(entry.step),
          y: toScreenY(entry.avgDistance),
        });
        theoreticalPoints.push({
          x: toScreenX(entry.step),
          y: toScreenY(entry.theoretical),
        });
      }

      // Always include the last point
      const last = history[history.length - 1];
      actualPoints.push({
        x: toScreenX(last.step),
        y: toScreenY(last.avgDistance),
      });
      theoreticalPoints.push({
        x: toScreenX(last.step),
        y: toScreenY(last.theoretical),
      });

      // --- Draw theoretical line (dashed yellow) ---
      drawLine(ctx, theoreticalPoints, COLORS.yellow, 2, true);

      // --- Draw actual average distance line (solid blue) ---
      drawLine(ctx, actualPoints, COLORS.blue, 2);

      // --- Draw endpoint dots ---
      const lastActual = actualPoints[actualPoints.length - 1];
      const lastTheory = theoreticalPoints[theoreticalPoints.length - 1];
      drawDot(ctx, lastActual.x, lastActual.y, 3, COLORS.blue);
      drawDot(ctx, lastTheory.x, lastTheory.y, 3, COLORS.yellow);

      // --- Legend (top-right corner) ---
      const legendX = plotRight - 140;
      const legendY = plotTop + 10;

      // Actual line legend
      ctx.fillStyle = COLORS.blue;
      ctx.fillRect(legendX, legendY, 16, 3);
      drawText(ctx, 'Avg Distance', legendX + 22, legendY + 1, {
        color: COLORS.textSecondary,
        font: '11px Inter, sans-serif',
      });

      // Theoretical line legend
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = COLORS.yellow;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY + 18);
      ctx.lineTo(legendX + 16, legendY + 18);
      ctx.stroke();
      ctx.setLineDash([]);
      drawText(ctx, 'Expected (s\u00B7\u221An)', legendX + 22, legendY + 19, {
        color: COLORS.textSecondary,
        font: '11px Inter, sans-serif',
      });

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(animFrameRef.current);
  }, [distanceHistoryRef]);

  return (
    <canvas
      ref={canvasRef}
      className="walk-stats-graph"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
