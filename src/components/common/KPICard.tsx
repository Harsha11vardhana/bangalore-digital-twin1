import { useEffect, useState, memo } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, LineChart, Line } from 'recharts';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { KPIData } from '@/types';

interface KPICardProps {
  data: KPIData;
  delay?: number;
}

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    let frame: number;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

const statusColor: Record<KPIData['status'], string> = {
  good: '#3EE083',
  warning: '#FFB454',
  critical: '#FF5470',
};

function KPICard({ data, delay = 0 }: KPICardProps) {
  const animatedValue = useCountUp(data.value);
  const isPositive = data.delta >= 0;
  const displayValue =
    data.value > 1000 ? Math.round(animatedValue).toLocaleString('en-IN') : animatedValue.toFixed(1);

  const chartData = data.trend.map((v, i) => ({ i, v }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass-panel px-4 py-3.5 flex flex-col gap-1.5 min-w-[172px]"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wider text-ink-muted font-medium">{data.label}</span>
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: statusColor[data.status], boxShadow: `0 0 8px ${statusColor[data.status]}` }}
        />
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="font-display text-2xl font-semibold text-ink-primary tabular-nums">{displayValue}</span>
          <span className="text-xs text-ink-muted">{data.unit}</span>
        </div>
        <div className="h-8 w-16 opacity-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={isPositive ? '#22F0D8' : '#FF5470'}
                strokeWidth={1.75}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className={`flex items-center gap-0.5 text-[11px] font-mono ${isPositive ? 'text-alert-green' : 'text-alert-red'}`}>
        {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
        {Math.abs(data.delta).toFixed(1)}%
      </div>
    </motion.div>
  );
}

export default memo(KPICard);
