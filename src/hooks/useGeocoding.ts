import { useState, useRef } from 'react';
import type { LatLon, BoundingBox } from '../types';

export interface GeocodingResult {
  displayName: string;
  shortName: string;
  location: LatLon;
  bbox: BoundingBox;
}

interface NominatimResult {
  display_name: string;
  name: string;
  lat: string;
  lon: string;
  boundingbox: [string, string, string, string]; // [south, north, west, east]
}

export function useGeocoding() {
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function search(query: string) {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        q: query,
        format: 'json',
        limit: '6',
        addressdetails: '0',
      });

      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`,
        {
          signal: ctrl.signal,
          headers: { 'Accept-Language': 'en', 'User-Agent': 'terRAIN-explorer/1.0' },
        },
      );

      if (!res.ok) throw new Error('Geocoding request failed');
      const json: NominatimResult[] = await res.json();

      const mapped: GeocodingResult[] = json.map((r) => {
        const lat = parseFloat(r.lat);
        const lon = parseFloat(r.lon);
        const [s, n, w, e] = r.boundingbox.map(parseFloat);

        // Clamp bbox to a reasonable terrain-visible size (≤ ~1.5° per side)
        const latSpan = Math.min(n - s, 0.6);
        const lonSpan = Math.min(e - w, 0.6);

        const bbox: BoundingBox = {
          north: lat + latSpan / 2,
          south: lat - latSpan / 2,
          east:  lon + lonSpan / 2,
          west:  lon - lonSpan / 2,
        };

        const parts = r.display_name.split(',');
        const shortName = parts.slice(0, 2).join(',').trim();

        return { displayName: r.display_name, shortName, location: { lat, lon }, bbox };
      });

      if (!ctrl.signal.aborted) {
        setResults(mapped);
      }
    } catch (e: unknown) {
      if ((e as Error).name !== 'AbortError') {
        setError('Could not reach Nominatim');
        setResults([]);
      }
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }

  function clear() {
    setResults([]);
    setError(null);
  }

  return { results, loading, error, search, clear };
}
