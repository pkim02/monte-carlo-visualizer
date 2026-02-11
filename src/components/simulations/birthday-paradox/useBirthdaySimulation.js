import { useReducer, useRef, useCallback } from 'react';
import { useAnimationFrame } from '../../../hooks/useAnimationFrame';

// --- Compute the theoretical probability of at least one shared birthday ---
function theoreticalProbability(n) {
  let noCollision = 1;
  for (let i = 0; i < n; i++) {
    noCollision *= (365 - i) / 365;
  }
  return 1 - noCollision;
}

// --- Pre-compute the full theoretical curve for group sizes 2..maxGroupSize ---
function buildTheoreticalCurve(maxGroupSize) {
  const curve = [];
  for (let n = 2; n <= maxGroupSize; n++) {
    curve.push({ groupSize: n, probability: theoreticalProbability(n) });
  }
  return curve;
}

// --- Run a single trial: does a group of n people share any birthday? ---
function runTrial(groupSize) {
  const seen = new Set();
  for (let i = 0; i < groupSize; i++) {
    const birthday = Math.floor(Math.random() * 365);
    if (seen.has(birthday)) return true; // collision found
    seen.add(birthday);
  }
  return false;
}

// --- Reducer ---
const MAX_GROUP_SIZE = 70;

const initialState = {
  isRunning: false,
  speed: 3,             // group sizes processed per frame
  trialsPerSize: 1000,
  maxGroupSize: MAX_GROUP_SIZE,
  currentGroupSize: 2,  // next group size to simulate
  results: [],          // array of { groupSize, empirical, theoretical }
  theoreticalCurve: buildTheoreticalCurve(MAX_GROUP_SIZE),
  isComplete: false,
  // Snapshot of the most recent trial for the room visual
  currentRoom: {
    groupSize: 0,
    birthdays: [],
    collidingIndices: [],
  },
};

function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...state, isRunning: true };

    case 'PAUSE':
      return { ...state, isRunning: false };

    case 'RESET':
      return {
        ...initialState,
        speed: state.speed,
        trialsPerSize: state.trialsPerSize,
        theoreticalCurve: state.theoreticalCurve,
      };

    case 'SET_SPEED':
      return { ...state, speed: action.value };

    case 'SET_TRIALS':
      return { ...state, trialsPerSize: action.value };

    case 'ADD_RESULTS':
      return {
        ...state,
        results: [...state.results, ...action.batch],
        currentGroupSize: action.nextGroupSize,
        currentRoom: action.currentRoom,
        isComplete: action.nextGroupSize > state.maxGroupSize,
        isRunning: action.nextGroupSize > state.maxGroupSize ? false : state.isRunning,
      };

    default:
      return state;
  }
}

// --- Custom hook ---
export function useBirthdaySimulation() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Use a ref for the room visual data so the canvas can read it without re-renders
  const roomRef = useRef(initialState.currentRoom);
  // Use a ref for results so the graph canvas can read without re-renders
  const resultsRef = useRef([]);

  // Step function: called every animation frame while running
  const step = useCallback(() => {
    const { currentGroupSize, maxGroupSize, trialsPerSize, speed } = state;
    if (currentGroupSize > maxGroupSize) return;

    const batch = [];
    const groupsToProcess = Math.min(speed, maxGroupSize - currentGroupSize + 1);

    let lastRoom = roomRef.current;

    for (let g = 0; g < groupsToProcess; g++) {
      const groupSize = currentGroupSize + g;
      if (groupSize > maxGroupSize) break;

      let collisionCount = 0;

      // Run all trials for this group size
      // Keep track of the last trial's details for the room visual
      let lastBirthdays = [];
      let lastCollidingIndices = [];

      for (let t = 0; t < trialsPerSize; t++) {
        const birthdays = [];
        const seen = new Map(); // birthday -> first index
        const colliding = new Set();
        let hasCollision = false;

        for (let i = 0; i < groupSize; i++) {
          const bday = Math.floor(Math.random() * 365);
          birthdays.push(bday);
          if (seen.has(bday)) {
            hasCollision = true;
            colliding.add(i);
            colliding.add(seen.get(bday));
          } else {
            seen.set(bday, i);
          }
        }

        if (hasCollision) collisionCount++;

        // Keep the last trial's room data for visualization
        if (t === trialsPerSize - 1) {
          lastBirthdays = birthdays;
          lastCollidingIndices = [...colliding];
        }
      }

      const empirical = collisionCount / trialsPerSize;
      const theoretical = theoreticalProbability(groupSize);

      batch.push({ groupSize, empirical, theoretical });

      lastRoom = {
        groupSize,
        birthdays: lastBirthdays,
        collidingIndices: lastCollidingIndices,
      };
    }

    // Update refs for canvas components
    resultsRef.current = [...resultsRef.current, ...batch];
    roomRef.current = lastRoom;

    dispatch({
      type: 'ADD_RESULTS',
      batch,
      nextGroupSize: currentGroupSize + groupsToProcess,
      currentRoom: lastRoom,
    });
  }, [state]);

  // Drive the animation loop
  useAnimationFrame(step, state.isRunning);

  // --- Controls ---
  const start = useCallback(() => dispatch({ type: 'START' }), []);
  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), []);
  const reset = useCallback(() => {
    resultsRef.current = [];
    roomRef.current = initialState.currentRoom;
    dispatch({ type: 'RESET' });
  }, []);
  const setSpeed = useCallback((v) => dispatch({ type: 'SET_SPEED', value: v }), []);
  const setTrials = useCallback((v) => dispatch({ type: 'SET_TRIALS', value: v }), []);

  return {
    state,
    start,
    pause,
    reset,
    setSpeed,
    setTrials,
    resultsRef,
    roomRef,
  };
}
