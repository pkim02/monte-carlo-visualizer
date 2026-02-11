import { useRef, useEffect } from 'react';
import {
  setupCanvas,
  clearCanvas,
  drawAxes,
  drawLine,
  drawDashedLine,
  drawText,
} from '../../../utils/canvasHelpers';
import { COLORS } from '../../../utils/colors';
import { mapRange } from '../../../utils/math';

/**
 * PiConvergenceGraph shows how the pi estimate converges over time.
 *  - X axis = sample count (auto-scales)
 *  - Y axis = pi estimate (fixed 2 .. 4 range)
 *  - Horizontal dashed reference line at y = pi (yellow)
 *  - Blue line tracking the running estimate
 */
export function PiConvergenceGraph({ historyRef }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const padding = { top: 16, right: 20, bottom: 32, left: 50 };

    const draw = () => {
      const { ctx, width, height } = setupCanvas(canvas);

      // 1. Clear
      clearCanvas(ctx, width, height, COLORS.bgCanvas);

      const history = historyRef.current;
      const plotLeft = padding.left;
      const plotRight = width - padding.right;
      const plotTop = padding.top;
      const plotBottom = height - padding.bottom;

      // Y range is fixed: 2 to 4 (pi is ~3.14, this gives nice room)
      const yRange = [2, 4];
      // X range auto-scales based on sample count
      const xMax = history.length > 0 ? history[history.length - 1].count : 100;
      const xRange = [0, Math.max(xMax, 100)];

      // 2. Draw axes
      drawAxes(ctx, width, height, padding, xRange, yRange, {
        xLabel: 'Samples',
        yLabel: 'Estimate',
        tickCount: 5,
      });

      // 3. Horizontal reference line at y = pi
      const piY = mapRange(Math.PI, yRange[0], yRange[1], plotBottom, plotTop);
      drawDashedLine(ctx, plotLeft, piY, plotRight, piY, COLORS.yellow, 1);
      drawText(ctx, '\u03C0', plotRight + 4, piY, {
        color: COLORS.yellow,
        font: '12px Inter, sans-serif',
        align: 'left',
        baseline: 'middle',
      });

      // 4. Plot convergence line
      if (history.length >= 2) {
        // Downsample if there are too many points for the pixel width
        const maxPlotPoints = Math.floor(plotRight - plotLeft);
        const step = history.length > maxPlotPoints
          ? Math.ceil(history.length / maxPlotPoints)
          : 1;

        const linePoints = [];
        for (let i = 0; i < history.length; i += step) {
          const { count, estimate } = history[i];
          const px = mapRange(count, xRange[0], xRange[1], plotLeft, plotRight);
          const py = mapRange(estimate, yRange[0], yRange[1], plotBottom, plotTop);
          linePoints.push({ x: px, y: py });
        }
        // Always include the last point
        const last = history[history.length - 1];
        const lastPx = mapRange(last.count, xRange[0], xRange[1], plotLeft, plotRight);
        const lastPy = mapRange(last.estimate, yRange[0], yRange[1], plotBottom, plotTop);
        linePoints.push({ x: lastPx, y: lastPy });

        drawLine(ctx, linePoints, COLORS.blue, 1.5);
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(rafRef.current);
  }, [historyRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pi-convergence-graph"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
