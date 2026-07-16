import { useEffect, useRef } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';

/**
 * Advances the simulation clock in real time while `isPlaying` is true.
 * Mounted once at the app root. All derived UI reads `snapshot` from
 * useSimulationStore rather than running their own timers.
 */
export function useSimulationClock() {
  const frameRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    const step = (ts: number) => {
      const { isPlaying, speed, advance } = useSimulationStore.getState();
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dtSeconds = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;

      if (isPlaying) {
        advance(dtSeconds * speed);
      }
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);
}
