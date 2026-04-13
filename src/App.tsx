import { TerrainViewer } from './components/TerrainViewer';
import { Sidebar } from './components/Sidebar';
import { Timeline } from './components/Timeline';
import { WeatherPanel } from './components/WeatherPanel';
import { Toolbar } from './components/Toolbar';
import { ElevationLegend } from './components/ElevationLegend';
import { useAppStore } from './store/useAppStore';
import { useElevation } from './hooks/useElevation';

function LegendConnector() {
  const bbox = useAppStore((s) => s.bbox);
  const { grid } = useElevation(bbox);
  return (
    <ElevationLegend
      minElevation={grid?.minElevation}
      maxElevation={grid?.maxElevation}
    />
  );
}

export default function App() {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#08090e', overflow: 'hidden',
    }}>
      {/* ── 3D viewport (fills everything) ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <TerrainViewer />
      </div>

      {/* ── Left sidebar ── */}
      <Sidebar />

      {/* ── Top toolbar (shifts right when sidebar is open) ── */}
      <Toolbar />

      {/* ── Right weather panel ── */}
      <WeatherPanel />

      {/* ── Elevation / weather legend (bottom-right, above timeline) ── */}
      <LegendConnector />

      {/* ── Bottom timeline ── */}
      <Timeline />
    </div>
  );
}
