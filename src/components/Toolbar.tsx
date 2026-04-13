import { useAppStore } from '../store/useAppStore';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../data/events';

export function Toolbar() {
  const {
    wireframe, setWireframe,
    showWeatherOverlay, setShowWeatherOverlay,
    weatherOverlay, setWeatherOverlay,
    activeEvent, weatherData,
    sidebarOpen,
  } = useAppStore();

  const catColor = CATEGORY_COLORS[activeEvent.category] ?? '#4a9eff';

  return (
    <div style={{
      position: 'absolute',
      top: 12,
      // Shift right when sidebar is open
      left: sidebarOpen ? 308 : 48,
      transition: 'left 0.25s cubic-bezier(0.4,0,0.2,1)',
      zIndex: 20,
      display: 'flex',
      alignItems: 'center',
      gap: 6,
    }}>
      {/* Category badge */}
      <div style={{
        padding: '5px 10px', borderRadius: 20,
        background: `${catColor}18`,
        border: `1px solid ${catColor}44`,
        color: catColor,
        fontSize: 10.5, letterSpacing: '0.04em',
        display: 'flex', alignItems: 'center', gap: 5,
      }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: catColor, flexShrink: 0 }} />
        {CATEGORY_LABELS[activeEvent.category]}
      </div>

      {/* Divider */}
      <div style={{ width: 1, height: 16, background: '#1e2333' }} />

      {/* Wireframe toggle */}
      <button
        onClick={() => setWireframe(!wireframe)}
        title="Toggle wireframe"
        style={{
          padding: '5px 10px', borderRadius: 6, fontSize: 11,
          border: `1px solid ${wireframe ? '#4a9eff' : '#1e2333'}`,
          background: wireframe ? '#162a44' : '#0f1117',
          color: wireframe ? '#4a9eff' : '#8892a4',
          cursor: 'pointer', transition: 'all 0.12s',
          display: 'flex', alignItems: 'center', gap: 5,
        }}
      >
        <span style={{ fontSize: 13 }}>⬚</span>
        Wire
      </button>

      {/* Weather overlay toggle */}
      <button
        onClick={() => setShowWeatherOverlay(!showWeatherOverlay)}
        title="Toggle weather overlay"
        style={{
          padding: '5px 10px', borderRadius: 6, fontSize: 11,
          border: `1px solid ${showWeatherOverlay ? '#4a9eff' : '#1e2333'}`,
          background: showWeatherOverlay ? '#162a44' : '#0f1117',
          color: showWeatherOverlay ? '#4a9eff' : '#8892a4',
          cursor: 'pointer', transition: 'all 0.12s',
          display: 'flex', alignItems: 'center', gap: 5,
        }}
      >
        <span style={{ fontSize: 13 }}>🌤</span>
        Overlay
      </button>

      {/* Overlay type chips — only when overlay is on */}
      {showWeatherOverlay && (
        <>
          {(['temperature', 'precipitation', 'wind'] as const).map((ov) => (
            <button
              key={ov}
              onClick={() => setWeatherOverlay(weatherOverlay === ov ? 'none' : ov)}
              style={{
                padding: '4px 9px', borderRadius: 20, fontSize: 10.5,
                border: `1px solid ${weatherOverlay === ov ? '#4a9eff' : '#1e2333'}`,
                background: weatherOverlay === ov ? '#162a44' : 'transparent',
                color: weatherOverlay === ov ? '#4a9eff' : '#4a5268',
                cursor: 'pointer', transition: 'all 0.12s', textTransform: 'capitalize',
              }}
            >
              {ov === 'temperature' ? '🌡 Temp' : ov === 'precipitation' ? '💧 Rain' : '💨 Wind'}
            </button>
          ))}
        </>
      )}

      {/* Live weather indicator */}
      {weatherData && (
        <>
          <div style={{ width: 1, height: 16, background: '#1e2333' }} />
          <div style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '5px 9px', borderRadius: 6,
            background: '#0f1117', border: '1px solid #1e2333',
            fontSize: 11, color: '#8892a4',
          }}>
            <span style={{
              width: 5, height: 5, borderRadius: '50%', background: '#4a9eff',
              flexShrink: 0,
              animation: 'pulse-dot 2s ease-in-out infinite',
            }} />
            Live
          </div>
        </>
      )}
    </div>
  );
}
