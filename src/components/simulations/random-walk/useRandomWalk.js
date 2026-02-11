import { useReducer, useRef, useCallback } from 'react';
import { useAnimationFrame } from '../../../hooks/useAnimationFrame';
import { WALKER_COLORS } from '../../../utils/colors';
import { distance } from '../../../utils/math';

// --- Reducer for config + stats ---
const initialState = {
  stepCount: 0,
  numWalkers: 2,
  stepSize: 15,
  speed: 5,
  isRunning: false,
  avgDistance: 0,
  theoreticalDistance: 0,
};

function reducer(state, action) {
  switch (action.type) {
    case 'STEP': {
      const stepCount = state.stepCount + 1;
      const theoreticalDistance = state.stepSize * Math.sqrt(stepCount);
      return {
        ...state,
        stepCount,
        avgDistance: action.avgDistance,
        theoreticalDistance,
      };
    }
    case 'SET_NUM_WALKERS':
      return { ...state, numWalkers: action.value };
    case 'SET_STEP_SIZE':
      return { ...state, stepSize: action.value };
    case 'SET_SPEED':
      return { ...state, speed: action.value };
    case 'START':
      return { ...state, isRunning: true };
    case 'PAUSE':
      return { ...state, isRunning: false };
    case 'RESET':
      return { ...initialState, numWalkers: state.numWalkers, stepSize: state.stepSize, speed: state.speed };
    default:
      return state;
  }
}

// --- Helper: create a fresh walker ---
function createWalker(index) {
  return {
    path: [{ x: 0, y: 0 }],
    color: WALKER_COLORS[index % WALKER_COLORS.length],
  };
}

// --- Custom hook ---
export function useRandomWalk() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Mutable data stored in refs for performance
  const walkersRef = useRef([]);
  const distanceHistoryRef = useRef([]); // array of { step, avgDistance, theoretical }

  // Ensure walkers array matches numWalkers (called before simulation starts)
  const initWalkers = useCallback((numWalkers) => {
    const walkers = [];
    for (let i = 0; i < numWalkers; i++) {
      walkers.push(createWalker(i));
    }
    walkersRef.current = walkers;
    distanceHistoryRef.current = [];
  }, []);

  // Advance all walkers by one step
  const advanceOneStep = useCallback((stepSize) => {
    const walkers = walkersRef.current;
    let totalDistance = 0;

    for (let i = 0; i < walkers.length; i++) {
      const walker = walkers[i];
      const last = walker.path[walker.path.length - 1];

      // Random direction in [0, 2*PI)
      const theta = Math.random() * Math.PI * 2;
      const nx = last.x + stepSize * Math.cos(theta);
      const ny = last.y + stepSize * Math.sin(theta);

      walker.path.push({ x: nx, y: ny });
      totalDistance += distance(nx, ny);
    }

    return totalDistance / walkers.length;
  }, []);

  // Each animation frame: advance by `speed` steps
  const step = useCallback(() => {
    const { speed, stepSize } = state;

    for (let i = 0; i < speed; i++) {
      const avgDist = advanceOneStep(stepSize);
      const currentStep = walkersRef.current[0].path.length - 1;
      const theoretical = stepSize * Math.sqrt(currentStep);

      distanceHistoryRef.current.push({
        step: currentStep,
        avgDistance: avgDist,
        theoretical,
      });

      dispatch({ type: 'STEP', avgDistance: avgDist });
    }
  }, [state, advanceOneStep]);

  // Drive animation loop
  useAnimationFrame(step, state.isRunning);

  // --- Controls ---
  const start = useCallback(() => {
    // Initialize walkers if not yet created or if count changed
    if (
      walkersRef.current.length === 0 ||
      walkersRef.current.length !== state.numWalkers
    ) {
      initWalkers(state.numWalkers);
    }
    dispatch({ type: 'START' });
  }, [state.numWalkers, initWalkers]);

  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
    walkersRef.current = [];
    distanceHistoryRef.current = [];
  }, []);

  const setSpeed = useCallback((value) => {
    dispatch({ type: 'SET_SPEED', value });
  }, []);

  const setStepSize = useCallback((value) => {
    dispatch({ type: 'SET_STEP_SIZE', value });
  }, []);

  const setNumWalkers = useCallback((value) => {
    dispatch({ type: 'SET_NUM_WALKERS', value });
  }, []);

  return {
    state,
    walkersRef,
    distanceHistoryRef,
    start,
    pause,
    reset,
    setSpeed,
    setStepSize,
    setNumWalkers,
  };
}
