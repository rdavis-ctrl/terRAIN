// ─── Location & Elevation ────────────────────────────────────────────────────

export interface LatLon {
  lat: number;
  lon: number;
}

export interface BoundingBox {
  north: number;
  south: number;
  east: number;
  west: number;
}

/** A flat array of elevation values (metres), row-major, [row][col] order */
export interface ElevationGrid {
  values: number[];       // length = resolution * resolution
  resolution: number;     // grid dimension (e.g. 64 → 64×64)
  minElevation: number;
  maxElevation: number;
  bbox: BoundingBox;
}

// ─── Historical Events ────────────────────────────────────────────────────────

export type EventCategory =
  | 'volcanic'
  | 'hurricane'
  | 'flood'
  | 'earthquake'
  | 'drought'
  | 'wildfire'
  | 'glacial'
  | 'tornado'
  | 'tsunami'
  | 'blizzard';

export interface HistoricalEvent {
  id: string;
  name: string;
  shortName: string;
  date: string;           // ISO date string or year string
  category: EventCategory;
  location: LatLon;
  bbox: BoundingBox;
  description: string;
  impact: string;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
}

// ─── Weather ─────────────────────────────────────────────────────────────────

export interface CurrentWeather {
  temperature: number;         // °C
  windspeed: number;           // km/h
  winddirection: number;       // degrees
  weathercode: number;         // WMO code
  precipitation: number;       // mm
  time: string;
}

export interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  windspeedMax: number;
  weathercode: number;
}

export interface WeatherData {
  current: CurrentWeather;
  forecast: ForecastDay[];
  location: LatLon;
}

// ─── App State ────────────────────────────────────────────────────────────────

export type AppPhase = 'terrain' | 'events' | 'weather';

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
}

export type WeatherOverlay = 'none' | 'temperature' | 'precipitation' | 'wind';
