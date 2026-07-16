import { memo } from 'react';
import { motion } from 'framer-motion';
import { Sunrise, Sun, Sunset, Moon, Play, Pause, Gauge } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import type { TimeOfDay } from '@/types';

const TIME_META: Record<TimeOfDay, { label: string; icon: typeof Sunrise; startMinutes: number }> = {
  morning: { label: 'Morning', icon: Sunrise, startMinutes: 6 * 60 },
  afternoon: { label: 'Afternoon', icon: Sun, startMinutes: 11 * 60 },
  evening: { label: 'Evening', icon: Sunset, startMinutes: 16 * 60 },
  night: { label: 'Night', icon: Moon, startMinutes: 20 * 60 },
};

const DAY_MINUTES = 1440;
const SPEEDS = [1, 3, 8, 20];

function formatClock(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 === 0 ? 12 : h % 12;
  return `${displayHour}:${m.toString().padStart(2, '0')} ${period}`;
}

function TimelineSlider() {
  const { simMinutes, setSimMinutes, isPlaying, togglePlay, speed, setSpeed } = useSimulationStore();
  const timeOfDay = useSimulationStore((s) => s.snapshot.timeOfDay);
  const current = TIME_META[timeOfDay];
  const Icon = current.icon;

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    setSpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  return (
    <div className="pointer-events-auto w-full max-w-2xl">
      <div className="glass-panel-solid px-5 py-3.5 hud-scanline">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="w-6 h-6 rounded-lg bg-signal-blue/15 hover:bg-signal-blue/25 flex items-center justify-center transition-colors shrink-0"
              aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
            >
              {isPlaying ? <Pause size={12} className="text-signal-blue" /> : <Play size={12} className="text-signal-blue" />}
            </button>
            <Icon size={15} className="text-pulse-cyan" />
            <span className="text-sm font-medium text-ink-primary">{current.label}</span>
            <span className="text-[12px] text-ink-primary font-mono tabular-nums bg-white/[0.04] px-2 py-0.5 rounded-md">
              {formatClock(simMinutes)}
            </span>
          </div>
          <button
            onClick={cycleSpeed}
            className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-ink-faint hover:text-pulse-cyan transition-colors font-mono"
          >
            <Gauge size={11} />
            {speed}x
          </button>
        </div>

        <div className="relative h-8 flex items-center">
          <div className="absolute left-0 right-0 h-1 rounded-full bg-white/[0.06]" />
          <motion.div
            className="absolute left-0 h-1 rounded-full bg-gradient-to-r from-signal-blue to-pulse-cyan"
            style={{ width: `${(simMinutes / DAY_MINUTES) * 100}%` }}
            transition={{ duration: 0.1 }}
          />

          <input
            type="range"
            min={0}
            max={DAY_MINUTES - 1}
            step={1}
            value={simMinutes}
            onChange={(e) => setSimMinutes(Number(e.target.value))}
            className="absolute left-0 right-0 w-full h-8 opacity-0 cursor-pointer z-10"
            aria-label="Scrub simulated time of day"
          />

          <motion.span
            className="absolute w-3 h-3 rounded-full bg-pulse-cyan pointer-events-none"
            style={{ left: `calc(${(simMinutes / DAY_MINUTES) * 100}% - 6px)`, boxShadow: '0 0 12px rgba(34,240,216,0.7)' }}
            transition={{ duration: 0.1 }}
          />

          <div className="absolute left-0 right-0 flex justify-between pointer-events-none">
            {(Object.keys(TIME_META) as TimeOfDay[]).map((t) => {
              const StopIcon = TIME_META[t].icon;
              const active = timeOfDay === t;
              return (
                <div key={t} className="relative flex flex-col items-center" style={{ left: 0 }}>
                  <StopIcon
                    size={12}
                    className={`absolute -bottom-5 transition-colors ${active ? 'text-pulse-cyan' : 'text-ink-faint'}`}
                    style={{ left: `${(TIME_META[t].startMinutes / DAY_MINUTES) * 100}%`, transform: 'translateX(-50%)', position: 'absolute' }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(TimelineSlider);
