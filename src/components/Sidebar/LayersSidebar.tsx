import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronsLeft, ChevronsRight, Layers } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';
import { DEFAULT_LAYERS } from '@/data/mockData';
import { resolveIcon } from '@/utils/icons';
import type { LayerConfig } from '@/types';

const CATEGORY_LABELS: Record<LayerConfig['category'], string> = {
  infrastructure: 'Infrastructure',
  environment: 'Environment',
  safety: 'Safety',
  intelligence: 'Intelligence',
};

function LayersSidebar() {
  const { layers, toggleLayer, sidebarOpen, toggleSidebar } = useTwinStore();

  const grouped = DEFAULT_LAYERS.reduce<Record<string, LayerConfig[]>>((acc, layer) => {
    acc[layer.category] = acc[layer.category] || [];
    acc[layer.category].push(layer);
    return acc;
  }, {});

  return (
    <div className="pointer-events-auto flex items-start gap-2">
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-solid w-[260px] max-h-[calc(100vh-180px)] overflow-y-auto"
          >
            <div className="px-4 pt-4 pb-2 flex items-center gap-2 sticky top-0 bg-panel/90 backdrop-blur-glass z-10">
              <Layers size={15} className="text-signal-blue" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Layers</h2>
            </div>
            <div className="px-3 pb-4 flex flex-col gap-4">
              {Object.entries(grouped).map(([category, categoryLayers]) => (
                <div key={category}>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint px-1.5 pb-1.5 pt-1">
                    {CATEGORY_LABELS[category as LayerConfig['category']]}
                  </p>
                  <div className="flex flex-col gap-0.5">
                    {categoryLayers.map((layer) => {
                      const Icon = resolveIcon(layer.icon);
                      const enabled = layers[layer.id];
                      return (
                        <button
                          key={layer.id}
                          onClick={() => toggleLayer(layer.id)}
                          className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all text-left ${
                            enabled ? 'bg-signal-blue/10' : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <Icon
                            size={15}
                            className={enabled ? 'text-signal-blue' : 'text-ink-faint group-hover:text-ink-muted'}
                          />
                          <div className="flex-1 min-w-0">
                            <p className={`text-[13px] leading-tight ${enabled ? 'text-ink-primary' : 'text-ink-muted'}`}>
                              {layer.label}
                            </p>
                          </div>
                          <span
                            className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 ${
                              enabled ? 'bg-signal-blue' : 'bg-white/10'
                            }`}
                            style={{ height: 18, width: 32 }}
                          >
                            <motion.span
                              className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white"
                              animate={{ left: enabled ? 16 : 2 }}
                              transition={{ duration: 0.2 }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={toggleSidebar}
        className="glass-panel-solid w-8 h-8 flex items-center justify-center shrink-0 hover:bg-signal-blue/10 transition-colors"
        aria-label={sidebarOpen ? 'Collapse layers panel' : 'Expand layers panel'}
      >
        {sidebarOpen ? (
          <ChevronsLeft size={15} className="text-ink-muted" />
        ) : (
          <ChevronsRight size={15} className="text-ink-muted" />
        )}
      </button>
    </div>
  );
}

export default memo(LayersSidebar);
