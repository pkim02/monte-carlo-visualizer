import { useReducer, useRef, useState, useCallback } from 'react';
import { useAnimationFrame } from '../../../hooks/useAnimationFrame';

// --- Reducer for simulation statistics ---
const initialStats = {
  totalCount: 0,
  insideCount: 0,
  piEstimate: 0,
};

function statsReducer(state, action) {
  switch (action.type) {
    case 'ADD_POINTS': {
      const totalCount = state.totalCount + action.total;
      const insideCount = state.insideCount + action.inside;
      const piEstimate = (4 * insideCount) / totalCount;
      return { totalCount, insideCount, piEstimate };
    }
    case 'RESET':
      return initialStats;
    default:
      return state;
  }
}

// --- Custom hook ---
export function usePiSimulation() {
  const [stats, dispatch] = useReducer(statsReducer, initialStats);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(10);

  // Store points in a ref for performance — avoid re-renders on every frame
  const pointsRef = useRef([]);
  // Store convergence history: array of { count, estimate }
  const historyRef = useRef([]);

  // Generate a batch of random points each animation frame
  const step = useCallback(() => {
    let insideThisBatch = 0;
    const newPoints = [];

    for (let i = 0; i < speed; i++) {
      const x = Math.random() * 2 - 1; // [-1, 1]
      const y = Math.random() * 2 - 1; // [-1, 1]
      const inside = x * x + y * y <= 1;
      if (inside) insideThisBatch++;
      newPoints.push({ x, y, inside });
    }

    // Append to the points ref
    pointsRef.current.push(...newPoints);

    // Dispatch to reducer so React state updates
    dispatch({ type: 'ADD_POINTS', total: speed, inside: insideThisBatch });

    // Update convergence history
    const prevTotal = pointsRef.current.length - speed; // total before this batch
    const prevInside =
      historyRef.current.length > 0
        ? historyRef.current[historyRef.current.length - 1].insideCount
        : 0;
    const newInsideCount = prevInside + insideThisBatch;
    const newTotal = prevTotal + speed;
    const estimate = (4 * newInsideCount) / newTotal;
    historyRef.current.push({
      count: newTotal,
      estimate,
      insideCount: newInsideCount,
    });
  }, [speed]);

  // Drive the animation loop
  useAnimationFrame(step, isRunning);

  // --- Controls ---
  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => {
    setIsRunning(false);
    dispatch({ type: 'RESET' });
    pointsRef.current = [];
    historyRef.current = [];
  }, []);

  return {
    stats,
    isRunning,
    speed,
    setSpeed,
    start,
    pause,
    reset,
    pointsRef,
    historyRef,
  };
}
