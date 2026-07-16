import { lazy, Suspense } from 'react';
import LayersSidebar from '@/components/Sidebar/LayersSidebar';
import DistrictInfoCard from '@/components/Sidebar/DistrictInfoCard';
import SearchBar, { CoordinateReadout } from '@/components/TopBar/SearchBar';
import TimelineSlider from '@/components/Timeline/TimelineSlider';
import FloatingActions from '@/components/FAB/FloatingActions';
import BootScreen from '@/components/common/BootScreen';
import EmergencyStrip from '@/components/common/EmergencyStrip';
import { useSimulationClock } from '@/hooks/useSimulationClock';

// Code-split the heaviest surfaces — MapView pulls in MapLibre + deck.gl,
// AnalyticsPanel and AIPanel pull in Recharts. Splitting these keeps the
// initial bundle lean and lets the map start fetching tiles while the
// side panels are still hydrating.
const MapView = lazy(() => import('@/components/Map/MapView'));
const AnalyticsPanel = lazy(() => import('@/components/Analytics/AnalyticsPanel'));
const AIPanel = lazy(() => import('@/components/AICommandCenter/AIPanel'));

function PanelSkeleton({ className = '' }: { className?: string }) {
  return <div className={`glass-panel kpi-shimmer ${className}`} />;
}

export default function App() {
  // Drives the deterministic simulation clock forward in real time; every
  // panel below reads its state from useSimulationStore rather than ticking
  // independently, so nothing can ever fall out of sync.
  useSimulationClock();

  return (
    <div className="relative w-screen h-screen bg-void overflow-hidden">
      <BootScreen />

      {/* Base layer: full-screen map */}
      <Suspense fallback={<div className="absolute inset-0 bg-void kpi-shimmer" />}>
        <MapView />
      </Suspense>

      {/* UI overlay grid — pointer-events-none on the wrapper so map interaction
          passes through; individual panels opt back in via pointer-events-auto */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-5 gap-4">
        {/* Top row: search + coordinate readout + emergency strip */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <SearchBar />
          <div className="flex items-start gap-3 ml-auto flex-wrap justify-end">
            <EmergencyStrip />
            <CoordinateReadout />
          </div>
        </div>

        {/* Middle row: left sidebar, spacer, right analytics + AI panel */}
        <div className="flex items-start justify-between gap-4 flex-1 min-h-0">
          <LayersSidebar />

          <div className="flex-1 flex flex-col items-center justify-start gap-3 pointer-events-none">
            <DistrictInfoCard />
          </div>

          <div className="flex flex-col items-end gap-3">
            <Suspense fallback={<PanelSkeleton className="w-[320px] h-[420px] pointer-events-auto" />}>
              <AnalyticsPanel />
            </Suspense>
          </div>
        </div>

        {/* Bottom row: FABs, timeline, AI command center */}
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <FloatingActions />
          <div className="flex-1 flex justify-center min-w-[280px]">
            <TimelineSlider />
          </div>
          <Suspense fallback={<PanelSkeleton className="w-[400px] h-[220px] pointer-events-auto" />}>
            <AIPanel />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
