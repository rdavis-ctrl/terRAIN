import { useState, useEffect, useRef } from 'react';
import type { BoundingBox, ElevationGrid } from '../types';

const RESOLUTION = 64; // 64×64 grid = 4096 points

/**
 * Fetches elevation data from the Open-Elevation API for a bounding box.
 * Falls back to a Gaussian synthetic terrain if the API is unavailable.
 */
export function useElevation(bbox: BoundingBox | null) {
  const [grid, setGrid] = useState<ElevationGrid | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!bbox) return;

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setGrid(null);

    fetchElevationGrid(bbox, RESOLUTION, controller.signal)
      .then((g) => {
        if (!controller.signal.aborted) {
          setGrid(g);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.warn('Elevation fetch failed, using synthetic terrain:', err);
          setGrid(syntheticTerrain(bbox, RESOLUTION));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [bbox?.north, bbox?.south, bbox?.east, bbox?.west]);

  return { grid, loading, error };
}

// ─── Open-Elevation API ──────────────────────────────────────────────────────

async function fetchElevationGrid(
  bbox: BoundingBox,
  resolution: number,
  signal: AbortSignal,
): Promise<ElevationGrid> {
  const locations: { latitude: number; longitude: number }[] = [];

  for (let row = 0; row < resolution; row++) {
    for (let col = 0; col < resolution; col++) {
      const lat = bbox.north - ((bbox.north - bbox.south) * row) / (resolution - 1);
      const lon = bbox.west + ((bbox.east - bbox.west) * col) / (resolution - 1);
      locations.push({ latitude: lat, longitude: lon });
    }
  }

  // Open-Elevation POST API — free, no key
  const response = await fetch('https://api.open-elevation.com/api/v1/lookup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ locations }),
    signal,
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = await response.json();
  const values: number[] = data.results.map((r: { elevation: number }) => r.elevation);

  const minElevation = Math.min(...values);
  const maxElevation = Math.max(...values);

  return { values, resolution, minElevation, maxElevation, bbox };
}

// ─── Synthetic fallback terrain ───────────────────────────────────────────────

/**
 * Generates plausible-looking terrain using layered Perlin-style noise.
 * Used as a fallback when the elevation API is unavailable.
 */
function syntheticTerrain(bbox: BoundingBox, resolution: number): ElevationGrid {
  const values: number[] = [];

  // Seed based on bbox center so same location always looks the same
  const seedLat = (bbox.north + bbox.south) / 2;
  const seedLon = (bbox.east + bbox.west) / 2;

  for (let row = 0; row < resolution; row++) {
    for (let col = 0; col < resolution; col++) {
      const nx = col / (resolution - 1);
      const ny = row / (resolution - 1);

      // Multi-octave value noise
      let elevation = 0;
      elevation += smoothNoise(nx * 3 + seedLon, ny * 3 + seedLat) * 800;
      elevation += smoothNoise(nx * 7 + seedLon * 2, ny * 7 + seedLat * 2) * 300;
      elevation += smoothNoise(nx * 15 + seedLon * 3, ny * 15 + seedLat * 3) * 100;
      elevation += smoothNoise(nx * 31 + seedLon * 4, ny * 31 + seedLat * 4) * 40;

      // Clamp to realistic range
      elevation = Math.max(0, elevation + 200);
      values.push(elevation);
    }
  }

  const minElevation = Math.min(...values);
  const maxElevation = Math.max(...values);

  return { values, resolution, minElevation, maxElevation, bbox };
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const n00 = hash2(ix, iy);
  const n10 = hash2(ix + 1, iy);
  const n01 = hash2(ix, iy + 1);
  const n11 = hash2(ix + 1, iy + 1);

  return n00 + (n10 - n00) * ux + (n01 - n00) * uy + (n00 - n10 - n01 + n11) * ux * uy;
}

function hash2(x: number, y: number): number {
  let h = (x * 1664525 + y * 1013904223) | 0;
  h = ((h ^ (h >>> 16)) * 0x45d9f3b) | 0;
  h = ((h ^ (h >>> 16)) * 0x45d9f3b) | 0;
  h ^= h >>> 16;
  return (h & 0x7fffffff) / 0x7fffffff;
}
