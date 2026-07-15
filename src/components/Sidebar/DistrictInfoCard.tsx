import { AnimatePresence, motion } from 'framer-motion';
import { X, Users, Wind } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';
import { DISTRICTS } from '@/data/mockData';

export default function DistrictInfoCard() {
  const { selectedDistrictId, setSelectedDistrict } = useTwinStore();
  const district = DISTRICTS.find((d) => d.id === selectedDistrictId);

  return (
    <AnimatePresence>
      {district && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto glass-panel-solid px-4 py-3.5 w-64"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">District</p>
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
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <Users size={13} className="text-signal-blue" />
              <span className="text-sm font-mono text-ink-primary">{district.population.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wind size={13} className={district.aqi > 100 ? 'text-alert-red' : 'text-alert-green'} />
              <span className="text-sm font-mono text-ink-primary">{district.aqi} AQI</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
