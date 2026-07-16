import { create } from 'zustand';
import { computeSimSnapshot, DAY_MINUTES } from '@/sim/engine';
import type { SimSnapshot } from '@/sim/types';

interface SimulationState {
  simMinutes: number;
  snapshot: SimSnapshot;
  isPlaying: boolean;
  /** simulated minutes advanced per real second while playing */
  speed: number;

  setSimMinutes: (minutes: number) => void;
  advance: (deltaMinutes: number) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  setSpeed: (speed: number) => void;
}

const initialMinutes = 13 * 60; // start at early afternoon

export const useSimulationStore = create<SimulationState>((set, get) => ({
  simMinutes: initialMinutes,
  snapshot: computeSimSnapshot(initialMinutes),
  isPlaying: true,
  speed: 3,

  setSimMinutes: (minutes) => {
    const wrapped = ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
    set({ simMinutes: wrapped, snapshot: computeSimSnapshot(wrapped) });
  },
  advance: (deltaMinutes) => {
    const next = get().simMinutes + deltaMinutes;
    get().setSimMinutes(next);
  },
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setSpeed: (speed) => set({ speed }),
}));
