import { useAppStore } from '../store/useAppStore';
import { useWeather, getWeatherDescription, getWeatherIcon } from '../hooks/useWeather';
import { useEffect } from 'react';

// ─── Wind direction arrow ────────────────────────────────────────────────────

function WindArrow({ degrees }: { degrees: number }) {
  // Met degrees: 0=from N, 90=from E → rotate arrow to point in the direction wind blows TO
  return (
    <span style={{ display: 'inline-block', transform: `rotate(${degrees + 180}deg)`, fontSize: 14 }}>
      ↑
    </span>
  );
}

// ─── Stat tile ────────────────────────────────────────────────────────────────

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{
      flex: 1, padding: '8px 10px', borderRadius: 7,
      background: '#0d0f1a', border: '1px solid #1a1e2e',
      display: 'flex', flexDirection: 'column', gap: 2,
    }}>
      <div style={{ fontSize: 9.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#3a4258' }}>
        {label}
      </div>
      <div style={{ fontSize: 17, fontWeight: 600, color: '#d8e0ee', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: '#4a5268' }}>{sub}</div>}
    </div>
  );
}

// ─── Forecast row ─────────────────────────────────────────────────────────────

function ForecastRow({ date, tempMax, tempMin, weathercode, precipitationSum, windspeedMax }: {
  date: string; tempMax: number; tempMin: number;
  weathercode: number; precipitationSum: number; windspeedMax: number;
}) {
  const dayName = new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' });
  const isToday = date === new Date().toISOString().slice(0, 10);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7, padding: '6px 0',
      borderBottom: '1px solid #141828',
      background: isToday ? 'rgba(74,158,255,0.04)' : 'transparent',
    }}>
      <span style={{ width: 28, fontSize: 11, color: isToday ? '#4a9eff' : '#8892a4', fontWeight: isToday ? 600 : 400 }}>
        {isToday ? 'Now' : dayName}
      </span>
      <span style={{ fontSize: 14 }}>{getWeatherIcon(weathercode)}</span>
      <span style={{ flex: 1 }}>
        {precipitationSum > 0 && (
          <span style={{ fontSize: 10, color: '#4a9eff' }}>{precipitationSum.toFixed(1)}mm</span>
        )}
      </span>
      <span style={{ fontSize: 10, color: '#3a4258' }}>{Math.round(windspeedMax)}km/h</span>
      <span style={{ fontSize: 11.5, color: '#e8eaf0', fontVariantNumeric: 'tabular-nums', minWidth: 26, textAlign: 'right' }}>
        {Math.round(tempMax)}°
      </span>
      <span style={{ fontSize: 11, color: '#4a5268', fontVariantNumeric: 'tabular-nums', minWidth: 24, textAlign: 'right' }}>
        {Math.round(tempMin)}°
      </span>
    </div>
  );
}

// ─── Main panel ───────────────────────────────────────────────────────────────

export function WeatherPanel() {
  const { weatherPanelOpen, setWeatherPanelOpen, center, weatherData, setWeatherData } = useAppStore();

  // Fetch live weather whenever the panel is open (or location changes)
  const { data, loading, error } = useWeather(center);
  useEffect(() => {
    if (data) setWeatherData(data);
  }, [data, setWeatherData]);

  const displayData = weatherData;

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setWeatherPanelOpen(!weatherPanelOpen)}
        style={{
          position: 'absolute',
          right: weatherPanelOpen ? 270 : 12,
          top: 12,
          zIndex: 20,
          padding: '6px 12px', borderRadius: 7, fontSize: 11.5,
          background: '#0f1117',
          border: `1px solid ${weatherPanelOpen ? '#4a9eff' : '#1e2333'}`,
          color: weatherPanelOpen ? '#4a9eff' : '#8892a4',
          cursor: 'pointer', transition: 'all 0.25s ease',
          display: 'flex', alignItems: 'center', gap: 5,
        }}
      >
        <span>{getWeatherIcon(displayData?.current.weathercode ?? 0)}</span>
        {displayData ? `${Math.round(displayData.current.temperature)}°C` : 'Weather'}
      </button>

      {/* Slide-in panel */}
      <div style={{
        position: 'absolute', right: 0, top: 0, bottom: 0, width: 258,
        transform: weatherPanelOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.25s cubic-bezier(0.4,0,0.2,1)',
        zIndex: 15, background: '#090a10', borderLeft: '1px solid #1a1e2e',
        overflowY: 'auto', padding: '14px 12px',
        display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#e8eaf0' }}>Live Weather</div>
            <div style={{ fontSize: 10, color: '#3a4258', marginTop: 1 }}>Open-Meteo API · real-time</div>
          </div>
          <button
            onClick={() => setWeatherPanelOpen(false)}
            style={{
              width: 22, height: 22, borderRadius: 4, background: 'transparent',
              border: '1px solid #1e2333', color: '#4a5268', cursor: 'pointer', fontSize: 12,
            }}
          >×</button>
        </div>

        {/* Loading */}
        {loading && !displayData && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4a5268', fontSize: 12 }}>
            <div className="spinner" style={{
              width: 13, height: 13, border: '2px solid #1e2333',
              borderTopColor: '#4a9eff', borderRadius: '50%',
            }} />
            Fetching weather…
          </div>
        )}

        {error && !displayData && (
          <div style={{ fontSize: 11, color: '#ff6b6b' }}>Could not load weather data.</div>
        )}

        {displayData && (
          <>
            {/* Hero current temp */}
            <div style={{
              padding: '14px', borderRadius: 10,
              background: '#0d0f1a', border: '1px solid #1a1e2e',
              display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 40, lineHeight: 1 }}>
                  {getWeatherIcon(displayData.current.weathercode)}
                </span>
                <div>
                  <div style={{ fontSize: 34, fontWeight: 200, color: '#e8eaf0', lineHeight: 1 }}>
                    {Math.round(displayData.current.temperature)}°C
                  </div>
                  <div style={{ fontSize: 11, color: '#8892a4', marginTop: 3 }}>
                    {getWeatherDescription(displayData.current.weathercode)}
                  </div>
                </div>
              </div>
            </div>

            {/* Stat grid */}
            <div style={{ display: 'flex', gap: 6 }}>
              <StatTile
                label="Wind"
                value={`${Math.round(displayData.current.windspeed)}`}
                sub={`km/h`}
              />
              <div style={{ flex: 1, padding: '8px 10px', borderRadius: 7, background: '#0d0f1a', border: '1px solid #1a1e2e', display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ fontSize: 9.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#3a4258' }}>
                  Direction
                </div>
                <div style={{ fontSize: 20, color: '#d8e0ee', lineHeight: 1 }}>
                  <WindArrow degrees={displayData.current.winddirection} />
                </div>
                <div style={{ fontSize: 10, color: '#4a5268' }}>{Math.round(displayData.current.winddirection)}°</div>
              </div>
              {displayData.current.precipitation > 0 && (
                <StatTile
                  label="Rain"
                  value={displayData.current.precipitation.toFixed(1)}
                  sub="mm"
                />
              )}
            </div>

            {/* 7-day forecast */}
            <div>
              <div style={{ fontSize: 9.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#3a4258', marginBottom: 8 }}>
                7-Day Forecast
              </div>
              {displayData.forecast.map((day) => (
                <ForecastRow key={day.date} {...day} />
              ))}
            </div>

            {/* Data attribution */}
            <div style={{ fontSize: 9.5, color: '#2a3050', textAlign: 'center', marginTop: 4 }}>
              Data: open-meteo.com · Free API
            </div>
          </>
        )}
      </div>
    </>
  );
}
