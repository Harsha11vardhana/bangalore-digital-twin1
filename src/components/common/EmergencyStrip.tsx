import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Siren } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { useTwinStore } from '@/store/useStore';

const SEVERITY_COLOR: Record<string, string> = {
  low: '#3EE083',
  medium: '#FFB454',
  high: '#FF5470',
};

function EmergencyStrip() {
  const emergencies = useSimulationStore((s) => s.snapshot.emergencies);
  const flyTo = useTwinStore((s) => s.flyTo);

  if (emergencies.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="pointer-events-auto glass-panel-solid px-3.5 py-2 flex items-center gap-2"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-alert-green shadow-glowCyan" />
        <span className="text-[11px] text-ink-muted">All systems nominal</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="pointer-events-auto glass-panel-solid px-3.5 py-2 flex items-center gap-3 max-w-md overflow-x-auto"
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <Siren size={14} className="text-alert-red" />
        <span className="text-[11px] uppercase tracking-wider text-ink-muted">Active</span>
      </div>
      <div className="flex items-center gap-3 overflow-x-auto">
        <AnimatePresence initial={false}>
          {emergencies.map((alert) => (
            <motion.button
              key={alert.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={() => flyTo({ center: alert.coordinates, zoom: 14, pitch: 50 })}
              className="flex items-center gap-1.5 shrink-0 hover:opacity-80 transition-opacity"
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: SEVERITY_COLOR[alert.severity], boxShadow: `0 0 6px ${SEVERITY_COLOR[alert.severity]}` }}
              />
              <span className="text-[12px] text-ink-primary whitespace-nowrap capitalize">{alert.type} · {alert.location}</span>
              <span className="text-[10px] text-ink-faint font-mono whitespace-nowrap">ETA {alert.etaMinutes}m</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default memo(EmergencyStrip);
