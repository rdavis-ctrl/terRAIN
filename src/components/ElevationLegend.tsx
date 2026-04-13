import { useAppStore } from '../store/useAppStore';
import { HYPSOMETRIC_RAMP_STOPS } from '../utils/terrain';

interface ElevationLegendProps {
  minElevation?: number;
  maxElevation?: number;
}

const TEMP_STOPS: Array<[number, string]> = [
  [0,    '#0a1a7a'],
  [0.2,  '#2288dd'],
  [0.4,  '#44ddaa'],
  [0.55, '#ffee44'],
  [0.7,  '#ff8822'],
  [1.0,  '#cc1100'],
];

const PRECIP_STOPS: Array<[number, string]> = [
  [0, '#1a3a5c'],
  [0.3, '#1a5580'],
  [0.7, '#1a6aaa'],
  [1.0, '#4499dd'],
];

function gradientCSS(stops: Array<[number, string]>): string {
  const parts = stops.map(([t, c]) => `${c} ${(t * 100).toFixed(0)}%`);
  return `linear-gradient(to top, ${parts.join(', ')})`;
}

function tempLabel(t: number): string {
  // t=0 → -30°C, t=1 → 45°C
  return `${Math.round(-30 + t * 75)}°C`;
}

export function ElevationLegend({ minElevation, maxElevation }: ElevationLegendProps) {
  const { showWeatherOverlay, weatherOverlay } = useAppStore();

  const isTemp   = showWeatherOverlay && weatherOverlay === 'temperature';
  const isPrecip = showWeatherOverlay && weatherOverlay === 'precipitation';

  const stops    = isTemp ? TEMP_STOPS : isPrecip ? PRECIP_STOPS : HYPSOMETRIC_RAMP_STOPS;
  const gradient = gradientCSS(stops);

  const minLabel = isTemp ? tempLabel(0) : isPrecip ? '0 mm' :
    minElevation !== undefined ? `${Math.round(minElevation)} m` : '0 m';
  const maxLabel = isTemp ? tempLabel(1) : isPrecip ? '10+ mm' :
    maxElevation !== undefined ? `${Math.round(maxElevation)} m` : '—';
  const midLabel = isTemp ? tempLabel(0.5) : isPrecip ? '5 mm' :
    (minElevation !== undefined && maxElevation !== undefined)
      ? `${Math.round((minElevation + maxElevation) / 2)} m` : '';

  const title = isTemp ? 'Temperature' : isPrecip ? 'Precipitation' : 'Elevation';

  return (
    <div style={{
      position: 'absolute',
      right: 14,
      bottom: 72,
      zIndex: 12,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: 4,
      pointerEvents: 'none',
    }}>
      <span style={{ fontSize: 9, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#4a5268' }}>
        {title}
      </span>

      <div style={{ display: 'flex', alignItems: 'stretch', gap: 5 }}>
        {/* Labels */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <span style={{ fontSize: 10, color: '#8892a4' }}>{maxLabel}</span>
          {midLabel && <span style={{ fontSize: 10, color: '#4a5268' }}>{midLabel}</span>}
          <span style={{ fontSize: 10, color: '#8892a4' }}>{minLabel}</span>
        </div>

        {/* Colour bar */}
        <div style={{
          width: 10,
          height: 80,
          borderRadius: 3,
          background: gradient,
          border: '1px solid #1e2333',
        }} />
      </div>
    </div>
  );
}
