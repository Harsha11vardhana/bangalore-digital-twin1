import MapView from '@/components/Map/MapView';
import LayersSidebar from '@/components/Sidebar/LayersSidebar';
import DistrictInfoCard from '@/components/Sidebar/DistrictInfoCard';
import SearchBar, { CoordinateReadout } from '@/components/TopBar/SearchBar';
import AIPanel from '@/components/AICommandCenter/AIPanel';
import AnalyticsPanel from '@/components/Analytics/AnalyticsPanel';
import TimelineSlider from '@/components/Timeline/TimelineSlider';
import FloatingActions from '@/components/FAB/FloatingActions';
import BootScreen from '@/components/common/BootScreen';
import EmergencyStrip from '@/components/common/EmergencyStrip';

export default function App() {
  return (
    <div className="relative w-screen h-screen bg-void overflow-hidden">
      <BootScreen />

      {/* Base layer: full-screen map */}
      <MapView />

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
            <AnalyticsPanel />
          </div>
        </div>

        {/* Bottom row: FABs, timeline, AI command center */}
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <FloatingActions />
          <div className="flex-1 flex justify-center min-w-[280px]">
            <TimelineSlider />
          </div>
          <AIPanel />
        </div>
      </div>
    </div>
  );
}
