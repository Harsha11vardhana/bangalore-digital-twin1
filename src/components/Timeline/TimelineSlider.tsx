import { motion } from 'framer-motion';
import { Sunrise, Sun, Sunset, Moon } from 'lucide-react';
import { useTwinStore, TIME_SEQUENCE } from '@/store/useStore';
import type { TimeOfDay } from '@/types';

const TIME_META: Record<TimeOfDay, { label: string; icon: typeof Sunrise; range: string }> = {
  morning: { label: 'Morning', icon: Sunrise, range: '6 AM – 11 AM' },
  afternoon: { label: 'Afternoon', icon: Sun, range: '11 AM – 4 PM' },
  evening: { label: 'Evening', icon: Sunset, range: '4 PM – 8 PM' },
  night: { label: 'Night', icon: Moon, range: '8 PM – 6 AM' },
};

export default function TimelineSlider() {
  const { timelineIndex, setTimelineIndex, timeOfDay } = useTwinStore();
  const current = TIME_META[timeOfDay];
  const Icon = current.icon;

  return (
    <div className="pointer-events-auto w-full max-w-xl">
      <div className="glass-panel-solid px-5 py-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Icon size={15} className="text-pulse-cyan" />
            <span className="text-sm font-medium text-ink-primary">{current.label}</span>
            <span className="text-[11px] text-ink-muted font-mono">{current.range}</span>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-ink-faint">Simulated time-of-day</span>
        </div>

        <div className="relative h-8 flex items-center">
          <div className="absolute left-0 right-0 h-1 rounded-full bg-white/[0.06]" />
          <motion.div
            className="absolute left-0 h-1 rounded-full bg-gradient-to-r from-signal-blue to-pulse-cyan"
            animate={{ width: `${(timelineIndex / (TIME_SEQUENCE.length - 1)) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />

          <div className="absolute left-0 right-0 flex justify-between">
            {TIME_SEQUENCE.map((t, i) => {
              const StopIcon = TIME_META[t].icon;
              const active = i === timelineIndex;
              return (
                <button
                  key={t}
                  onClick={() => setTimelineIndex(i)}
                  className="relative flex flex-col items-center group"
                  aria-label={`Set time to ${TIME_META[t].label}`}
                >
                  <motion.span
                    animate={{
                      scale: active ? 1.3 : 1,
                      backgroundColor: active ? '#22F0D8' : 'rgba(255,255,255,0.12)',
                    }}
                    className="w-3 h-3 rounded-full flex items-center justify-center"
                    style={{ boxShadow: active ? '0 0 12px rgba(34,240,216,0.6)' : 'none' }}
                  />
                  <StopIcon
                    size={13}
                    className={`absolute -bottom-5 transition-colors ${
                      active ? 'text-pulse-cyan' : 'text-ink-faint group-hover:text-ink-muted'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
