import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronsRight, ChevronsLeft, BarChart3 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip, BarChart, Bar, CartesianGrid, YAxis } from 'recharts';
import { useTwinStore } from '@/store/useStore';
import { generateKPIBase, generateSparkline, DISTRICTS } from '@/data/mockData';
import KPICard from '@/components/common/KPICard';
import type { KPIData } from '@/types';

function buildKPIs(): KPIData[] {
  const base = generateKPIBase();
  return [
    { id: 'population', label: 'Population', value: base.population, unit: '', delta: 0.4, trend: generateSparkline(base.population, 10, 0.01), status: 'good', icon: 'Users' },
    { id: 'vehicles', label: 'Active Vehicles', value: base.activeVehicles, unit: '', delta: 2.1, trend: generateSparkline(base.activeVehicles, 10, 0.05), status: 'warning', icon: 'Car' },
    { id: 'speed', label: 'Avg Traffic Speed', value: base.avgTrafficSpeed, unit: 'km/h', delta: -3.2, trend: generateSparkline(base.avgTrafficSpeed, 10, 0.1), status: 'warning', icon: 'Route' },
    { id: 'aqi', label: 'Air Quality Index', value: base.aqi, unit: 'AQI', delta: 5.6, trend: generateSparkline(base.aqi, 10, 0.08), status: 'critical', icon: 'Wind' },
    { id: 'construction', label: 'Construction Projects', value: base.constructionProjects, unit: 'active', delta: 1.1, trend: generateSparkline(base.constructionProjects, 10, 0.02), status: 'good', icon: 'HardHat' },
    { id: 'water', label: 'Water Storage', value: base.waterStorage, unit: '%', delta: -1.4, trend: generateSparkline(base.waterStorage, 10, 0.03), status: 'good', icon: 'Droplets' },
    { id: 'power', label: 'Power Usage', value: base.powerUsage, unit: 'MW', delta: 4.3, trend: generateSparkline(base.powerUsage, 10, 0.04), status: 'warning', icon: 'Zap' },
    { id: 'rainfall', label: 'Rainfall', value: base.rainfall, unit: 'mm', delta: 12.0, trend: generateSparkline(base.rainfall, 10, 0.2), status: 'good', icon: 'CloudRain' },
    { id: 'emergency', label: 'Emergency Cases', value: base.emergencyCases, unit: 'active', delta: -8.0, trend: generateSparkline(base.emergencyCases, 10, 0.15), status: 'critical', icon: 'Siren' },
  ];
}

const powerTrend = Array.from({ length: 24 }, (_, h) => ({
  hour: `${h}:00`,
  load: Math.round(1800 + Math.sin((h - 6) / 3.8) * 900 + (h > 17 && h < 22 ? 400 : 0)),
}));

export default function AnalyticsPanel() {
  const { analyticsOpen, toggleAnalytics } = useTwinStore();
  const kpis = useMemo(buildKPIs, []);
  const aqiByDistrict = useMemo(
    () => DISTRICTS.map((d) => ({ name: d.name.split(' ')[0], aqi: d.aqi })).sort((a, b) => b.aqi - a.aqi),
    []
  );

  return (
    <div className="pointer-events-auto flex items-start gap-2">
      <button
        onClick={toggleAnalytics}
        className="glass-panel-solid w-8 h-8 flex items-center justify-center shrink-0 hover:bg-signal-blue/10 transition-colors"
        aria-label={analyticsOpen ? 'Collapse analytics panel' : 'Expand analytics panel'}
      >
        {analyticsOpen ? (
          <ChevronsRight size={15} className="text-ink-muted" />
        ) : (
          <ChevronsLeft size={15} className="text-ink-muted" />
        )}
      </button>

      <AnimatePresence mode="wait">
        {analyticsOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-solid w-[320px] max-h-[calc(100vh-180px)] overflow-y-auto"
          >
            <div className="px-4 pt-4 pb-2 flex items-center gap-2 sticky top-0 bg-panel/90 backdrop-blur-glass z-10">
              <BarChart3 size={15} className="text-signal-blue" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">City Analytics</h2>
            </div>

            <div className="px-3 pb-4 flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2">
                {kpis.map((kpi, i) => (
                  <KPICard key={kpi.id} data={kpi} delay={i * 0.04} />
                ))}
              </div>

              <div className="glass-panel px-3.5 py-3 mt-1">
                <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-2">Power Grid Load — 24h</p>
                <div className="h-28">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={powerTrend} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
                      <defs>
                        <linearGradient id="loadGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4C8DFF" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="#4C8DFF" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="hour" hide />
                      <Tooltip
                        contentStyle={{
                          background: 'rgba(11,18,32,0.95)',
                          border: '1px solid rgba(148,196,255,0.15)',
                          borderRadius: 10,
                          fontSize: 11,
                        }}
                        labelStyle={{ color: '#7C8AA5' }}
                        itemStyle={{ color: '#E8F0FF' }}
                      />
                      <Area type="monotone" dataKey="load" stroke="#4C8DFF" strokeWidth={2} fill="url(#loadGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel px-3.5 py-3">
                <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-2">AQI by District</p>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={aqiByDistrict} margin={{ left: -24, right: 4, top: 4, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,138,165,0.1)" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 9, fill: '#7C8AA5' }}
                        interval={0}
                        angle={-35}
                        textAnchor="end"
                        height={40}
                      />
                      <YAxis tick={{ fontSize: 9, fill: '#7C8AA5' }} width={24} />
                      <Tooltip
                        contentStyle={{
                          background: 'rgba(11,18,32,0.95)',
                          border: '1px solid rgba(148,196,255,0.15)',
                          borderRadius: 10,
                          fontSize: 11,
                        }}
                        cursor={{ fill: 'rgba(76,141,255,0.08)' }}
                      />
                      <Bar dataKey="aqi" fill="#4C8DFF" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
