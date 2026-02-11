import { useEffect, useRef } from 'react';

export function useAnimationFrame(callback, isRunning) {
  const callbackRef = useRef(callback);
  const frameRef = useRef();

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (!isRunning) return;

    const animate = () => {
      callbackRef.current();
      frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameRef.current);
  }, [isRunning]);
}
