import { create } from 'zustand';
import type { BoundingBox, HistoricalEvent, WeatherOverlay, LatLon, WeatherData } from '../types';
import { HISTORICAL_EVENTS, DEFAULT_EVENT_ID, getEventById } from '../data/events';

interface AppState {
  // ── Active location ────────────────────────────────────────────────────────
  activeEventId: string;
  activeEvent: HistoricalEvent;
  bbox: BoundingBox;
  center: LatLon;

  // ── Camera ─────────────────────────────────────────────────────────────────
  /** Increment to trigger a camera fly-to reset for the new event */
  cameraVersion: number;
  wireframe: boolean;

  // ── UI panels ──────────────────────────────────────────────────────────────
  sidebarOpen: boolean;
  weatherPanelOpen: boolean;
  activeTab: 'events' | 'search';

  // ── Timeline ───────────────────────────────────────────────────────────────
  timelineIndex: number;

  // ── Weather overlay ────────────────────────────────────────────────────────
  weatherOverlay: WeatherOverlay;
  showWeatherOverlay: boolean;
  weatherData: WeatherData | null;

  // ── Terrain loading ────────────────────────────────────────────────────────
  terrainLoading: boolean;

  // ── Category filter ────────────────────────────────────────────────────────
  categoryFilter: string | null;

  // ── Search ─────────────────────────────────────────────────────────────────
  searchQuery: string;

  // ── Actions ────────────────────────────────────────────────────────────────
  setActiveEvent: (id: string) => void;
  setCustomLocation: (name: string, location: LatLon, bbox: BoundingBox) => void;
  setSidebarOpen: (open: boolean) => void;
  setWeatherPanelOpen: (open: boolean) => void;
  setActiveTab: (tab: 'events' | 'search') => void;
  setTimelineIndex: (index: number) => void;
  setWeatherOverlay: (overlay: WeatherOverlay) => void;
  setShowWeatherOverlay: (show: boolean) => void;
  setWeatherData: (data: WeatherData | null) => void;
  setTerrainLoading: (loading: boolean) => void;
  setCategoryFilter: (category: string | null) => void;
  setSearchQuery: (query: string) => void;
  setWireframe: (wf: boolean) => void;
}

const defaultEvent = getEventById(DEFAULT_EVENT_ID)!;
const defaultIndex = HISTORICAL_EVENTS.findIndex((e) => e.id === DEFAULT_EVENT_ID);

export const useAppStore = create<AppState>((set) => ({
  activeEventId: DEFAULT_EVENT_ID,
  activeEvent: defaultEvent,
  bbox: defaultEvent.bbox,
  center: defaultEvent.location,

  cameraVersion: 0,
  wireframe: false,

  sidebarOpen: true,
  weatherPanelOpen: false,
  activeTab: 'events',

  timelineIndex: Math.max(0, defaultIndex),

  weatherOverlay: 'none',
  showWeatherOverlay: false,
  weatherData: null,

  terrainLoading: false,
  categoryFilter: null,
  searchQuery: '',

  setActiveEvent: (id) => {
    const event = getEventById(id);
    if (!event) return;
    const idx = HISTORICAL_EVENTS.findIndex((e) => e.id === id);
    set((s) => ({
      activeEventId: id,
      activeEvent: event,
      bbox: event.bbox,
      center: event.location,
      timelineIndex: Math.max(0, idx),
      cameraVersion: s.cameraVersion + 1,
      weatherData: null,
    }));
  },

  setCustomLocation: (name, location, bbox) => {
    const syntheticEvent: HistoricalEvent = {
      id: `custom-${Date.now()}`,
      name,
      shortName: name,
      date: new Date().toISOString().slice(0, 10),
      category: 'flood',
      location,
      bbox,
      description: `Custom searched location: ${name}`,
      impact: '',
    };
    set((s) => ({
      activeEventId: syntheticEvent.id,
      activeEvent: syntheticEvent,
      bbox,
      center: location,
      cameraVersion: s.cameraVersion + 1,
      weatherData: null,
    }));
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setWeatherPanelOpen: (open) => set({ weatherPanelOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setTimelineIndex: (index) => {
    const event = HISTORICAL_EVENTS[index];
    if (!event) return;
    set((s) => ({
      timelineIndex: index,
      activeEventId: event.id,
      activeEvent: event,
      bbox: event.bbox,
      center: event.location,
      cameraVersion: s.cameraVersion + 1,
      weatherData: null,
    }));
  },
  setWeatherOverlay: (overlay) => set({ weatherOverlay: overlay }),
  setShowWeatherOverlay: (show) => set({ showWeatherOverlay: show }),
  setWeatherData: (data) => set({ weatherData: data }),
  setTerrainLoading: (loading) => set({ terrainLoading: loading }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setWireframe: (wf) => set({ wireframe: wf }),
}));

// Re-export HistoricalEvent so Sidebar can import without circular issues
export type { HistoricalEvent };
