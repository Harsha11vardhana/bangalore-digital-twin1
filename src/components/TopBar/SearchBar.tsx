import { useState, memo } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Radio } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';
import { DISTRICT_PROFILES, POINTS_OF_INTEREST, BANGALORE_CENTER } from '@/data/mockData';

function SearchBar() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const flyTo = useTwinStore((s) => s.flyTo);
  const setSelectedDistrict = useTwinStore((s) => s.setSelectedDistrict);

  const results =
    query.length > 0
      ? [
          ...DISTRICT_PROFILES.filter((d) => d.name.toLowerCase().includes(query.toLowerCase())).map((d) => ({
            id: d.id,
            name: d.name,
            sub: 'District',
            coordinates: d.center,
          })),
          ...POINTS_OF_INTEREST.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())).map((p) => ({
            id: p.id,
            name: p.name,
            sub: p.category,
            coordinates: p.coordinates,
          })),
        ].slice(0, 6)
      : [];

  const handleSelect = (coordinates: [number, number], id: string) => {
    flyTo({ center: coordinates, zoom: 14.5, pitch: 55, bearing: 0 });
    setSelectedDistrict(id);
    setQuery('');
    setFocused(false);
  };

  return (
    <div className="pointer-events-auto w-full max-w-md">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="glass-panel-solid flex items-center gap-2.5 px-4 py-3"
      >
        <Search size={17} className="text-ink-muted shrink-0" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search districts, landmarks, metro stations…"
          className="bg-transparent outline-none text-sm w-full placeholder:text-ink-faint text-ink-primary"
        />
        <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-glass">
          <Radio size={13} className="text-pulse-cyan" />
          <span className="text-[11px] font-mono text-pulse-cyan tracking-wide">LIVE</span>
        </div>
      </motion.div>

      {focused && results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel-solid mt-2 overflow-hidden py-1.5"
        >
          {results.map((r) => (
            <button
              key={r.id}
              onMouseDown={() => handleSelect(r.coordinates, r.id)}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-signal-blue/10 transition-colors text-left"
            >
              <MapPin size={14} className="text-signal-blue shrink-0" />
              <span className="text-sm text-ink-primary">{r.name}</span>
              <span className="text-[11px] text-ink-muted ml-auto capitalize">{r.sub}</span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function CoordinateReadoutBase() {
  const flyToTarget = useTwinStore((s) => s.flyToTarget);
  const center = flyToTarget?.center ?? BANGALORE_CENTER;
  return (
    <div className="glass-panel-solid px-3.5 py-2 hidden md:flex items-center gap-3 font-mono text-[11px] text-ink-muted">
      <span>
        LAT <span className="text-ink-primary">{center[1].toFixed(4)}°</span>
      </span>
      <span className="w-px h-3 bg-glass" />
      <span>
        LNG <span className="text-ink-primary">{center[0].toFixed(4)}°</span>
      </span>
    </div>
  );
}

export const CoordinateReadout = memo(CoordinateReadoutBase);
export default memo(SearchBar);
