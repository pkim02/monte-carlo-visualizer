import { useRef, useEffect } from 'react';
import { setupCanvas, clearCanvas, drawDot, drawText } from '../../../utils/canvasHelpers';
import { COLORS } from '../../../utils/colors';

/**
 * BirthdayRoomVisual shows a ring of circles representing people.
 *  - Default color: blue
 *  - People with colliding birthdays: red (pulsing)
 *  - Displays the current group size in the center
 *
 * Runs its own requestAnimationFrame draw loop for smooth animation.
 * Size: 200x200 area.
 */
export function BirthdayRoomVisual({ roomRef }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let startTime = performance.now();

    const draw = () => {
      const { ctx, width, height } = setupCanvas(canvas);
      clearCanvas(ctx, width, height, COLORS.bgCanvas);

      const room = roomRef.current;
      const { groupSize, birthdays, collidingIndices } = room;

      const centerX = width / 2;
      const centerY = height / 2;

      if (groupSize === 0) {
        // No simulation data yet
        drawText(ctx, 'Waiting...', centerX, centerY, {
          color: COLORS.textMuted,
          font: '13px Inter, sans-serif',
          align: 'center',
          baseline: 'middle',
        });
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      // Ring radius adapts to the canvas size
      const ringRadius = Math.min(width, height) * 0.35;
      // Person circle radius scales down for larger groups
      const personRadius = Math.max(3, Math.min(8, 120 / groupSize));

      // Pulsing effect for colliding people
      const elapsed = performance.now() - startTime;
      const pulse = 0.6 + 0.4 * Math.sin(elapsed * 0.006);

      // Build colliding set for O(1) lookup
      const collidingSet = new Set(collidingIndices);

      // Draw each person in a ring
      for (let i = 0; i < groupSize; i++) {
        const angle = (2 * Math.PI * i) / groupSize - Math.PI / 2; // start from top
        const px = centerX + ringRadius * Math.cos(angle);
        const py = centerY + ringRadius * Math.sin(angle);

        const isColliding = collidingSet.has(i);

        if (isColliding) {
          // Draw a glowing red circle for colliding people
          const glowRadius = personRadius + 4 * pulse;
          ctx.globalAlpha = 0.3 * pulse;
          drawDot(ctx, px, py, glowRadius, COLORS.red);
          ctx.globalAlpha = 1;
          drawDot(ctx, px, py, personRadius, COLORS.red);
        } else {
          drawDot(ctx, px, py, personRadius, COLORS.blue);
        }
      }

      // Center label: group size
      drawText(ctx, `${groupSize}`, centerX, centerY - 8, {
        color: COLORS.textPrimary,
        font: 'bold 18px Inter, sans-serif',
        align: 'center',
        baseline: 'middle',
      });
      drawText(ctx, 'people', centerX, centerY + 10, {
        color: COLORS.textSecondary,
        font: '11px Inter, sans-serif',
        align: 'center',
        baseline: 'middle',
      });

      // Show collision count
      const collisionCount = collidingIndices.length;
      if (collisionCount > 0) {
        drawText(ctx, `${collisionCount} share a birthday`, centerX, height - 12, {
          color: COLORS.red,
          font: '10px Inter, sans-serif',
          align: 'center',
          baseline: 'bottom',
        });
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(rafRef.current);
  }, [roomRef]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '200px', height: '200px', display: 'block' }}
    />
  );
}
