import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';

const BOOT_STEPS = [
  'Establishing satellite uplink…',
  'Loading city topology…',
  'Initializing deterministic simulation engine…',
  'Calibrating cross-domain dependency graph…',
  'Bringing planner/executor online…',
  'Rendering digital twin…',
];

export default function BootScreen() {
  const { isBooting, setBooting } = useTwinStore();
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!isBooting) return;
    const interval = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= BOOT_STEPS.length - 1) {
          clearInterval(interval);
          setTimeout(() => setBooting(false), 500);
          return prev;
        }
        return prev + 1;
      });
    }, 420);
    return () => clearInterval(interval);
  }, [isBooting, setBooting]);

  return (
    <AnimatePresence>
      {isBooting && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-50 bg-void flex flex-col items-center justify-center gap-6"
        >
          <div className="relative w-20 h-20 flex items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-signal-blue/30 animate-pulse-ring" />
            <span
              className="absolute inset-0 rounded-full border border-pulse-cyan/30 animate-pulse-ring"
              style={{ animationDelay: '1s' }}
            />
            <Radar size={30} className="text-pulse-cyan" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-xl font-semibold text-gradient-signal tracking-tight">
              BANGALORE DIGITAL TWIN
            </h1>
            <p className="text-xs text-ink-muted mt-1 font-mono">CITY INTELLIGENCE PLATFORM</p>
          </div>
          <div className="w-64">
            <div className="h-0.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-signal-blue to-pulse-cyan"
                animate={{ width: `${((stepIndex + 1) / BOOT_STEPS.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <p className="text-[11px] text-ink-muted font-mono mt-2 text-center">{BOOT_STEPS[stepIndex]}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
