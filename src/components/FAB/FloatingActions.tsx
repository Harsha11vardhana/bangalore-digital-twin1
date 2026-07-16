import { memo } from 'react';
import { motion } from 'framer-motion';
import { Box, LocateFixed, Plane } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';
import { BANGALORE_CENTER } from '@/data/mockData';

interface FABProps {
  icon: typeof Box;
  label: string;
  active?: boolean;
  onClick: () => void;
}

function FAB({ icon: Icon, label, active, onClick }: FABProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`w-11 h-11 rounded-2xl glass-panel-solid flex items-center justify-center transition-shadow ${
        active ? 'shadow-glowCyan text-pulse-cyan' : 'text-ink-muted hover:text-ink-primary'
      }`}
    >
      <Icon size={18} />
    </motion.button>
  );
}

function FloatingActions() {
  const { is3D, toggle3D, flyTo, flyToTarget } = useTwinStore();

  const recenter = () => flyTo({ center: BANGALORE_CENTER, zoom: 11.5, pitch: 45, bearing: 0 });
  const flyToAirport = () => flyTo({ center: [77.7066, 13.1986], zoom: 13.5, pitch: 55, bearing: 0 });

  const handleToggle3D = () => {
    const nextIs3D = !is3D;
    toggle3D();
    const center = flyToTarget?.center ?? BANGALORE_CENTER;
    const zoom = flyToTarget?.zoom ?? 11.5;
    flyTo({ center, zoom, pitch: nextIs3D ? 45 : 0, bearing: 0 });
  };

  return (
    <div className="pointer-events-auto flex flex-col gap-2.5">
      <FAB icon={Box} label={is3D ? 'Switch to 2D' : 'Switch to 3D'} active={is3D} onClick={handleToggle3D} />
      <FAB icon={LocateFixed} label="Recenter on Bangalore" onClick={recenter} />
      <FAB icon={Plane} label="Fly to airport" onClick={flyToAirport} />
    </div>
  );
}

export default memo(FloatingActions);
