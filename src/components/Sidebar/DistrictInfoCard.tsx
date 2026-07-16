import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Users, Wind, Gauge, Waves } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';
import { useSimulationStore } from '@/store/useSimulationStore';

function DistrictInfoCard() {
  const { selectedDistrictId, setSelectedDistrict } = useTwinStore();
  const district = useSimulationStore((s) => (selectedDistrictId ? s.snapshot.districtsById[selectedDistrictId] : null));

  return (
    <AnimatePresence>
      {district && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto glass-panel-solid hud-scanline px-4 py-3.5 w-72"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">District · Live</p>
              <h3 className="font-display text-base font-semibold text-ink-primary">{district.name}</h3>
            </div>
            <button
              onClick={() => setSelectedDistrict(null)}
              className="text-ink-muted hover:text-ink-primary transition-colors"
              aria-label="Close district info"
            >
              <X size={15} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-3">
            <div className="flex items-center gap-1.5">
              <Users size={13} className="text-signal-blue" />
              <span className="text-sm font-mono text-ink-primary">{district.population.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wind size={13} className={district.aqi > 100 ? 'text-alert-red' : 'text-alert-green'} />
              <span className="text-sm font-mono text-ink-primary">{district.aqi} AQI</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Gauge size={13} className="text-alert-amber" />
              <span className="text-sm font-mono text-ink-primary capitalize">{district.congestionLevel}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Waves size={13} className={district.floodRisk > 40 ? 'text-alert-red' : 'text-ink-muted'} />
              <span className="text-sm font-mono text-ink-primary">{district.floodRisk}% flood</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default memo(DistrictInfoCard);
