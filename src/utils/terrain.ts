import * as THREE from 'three';
import type { ElevationGrid } from '../types';

export const TERRAIN_SIZE = 10; // world units wide/deep
export const HEIGHT_SCALE = 3.5; // vertical exaggeration factor

/**
 * Builds a THREE.BufferGeometry from an ElevationGrid.
 * The mesh sits centred on (0,0,0) in the XZ plane with Y as up.
 */
export function buildTerrainGeometry(grid: ElevationGrid): THREE.BufferGeometry {
  const { values, resolution, minElevation, maxElevation } = grid;
  const elevRange = Math.max(maxElevation - minElevation, 1);

  const geo = new THREE.PlaneGeometry(
    TERRAIN_SIZE,
    TERRAIN_SIZE,
    resolution - 1,
    resolution - 1,
  );

  // PlaneGeometry is in XY; rotate to XZ
  geo.rotateX(-Math.PI / 2);

  const positions = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < positions.count; i++) {
    const row = Math.floor(i / resolution);
    const col = i % resolution;
    const gridIdx = row * resolution + col;
    const elev = values[gridIdx] ?? minElevation;
    const normalised = (elev - minElevation) / elevRange;
    positions.setY(i, normalised * HEIGHT_SCALE);
  }

  positions.needsUpdate = true;
  geo.computeVertexNormals();

  return geo;
}

/**
 * Builds vertex colours for the geometry using hypsometric tinting.
 * Must be called after buildTerrainGeometry so vertex count is known.
 */
export function applyHypsometricColors(
  geo: THREE.BufferGeometry,
  grid: ElevationGrid,
): void {
  const { values, resolution, minElevation, maxElevation } = grid;
  const elevRange = Math.max(maxElevation - minElevation, 1);

  const count = (geo.attributes.position as THREE.BufferAttribute).count;
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / resolution);
    const col = i % resolution;
    const gridIdx = row * resolution + col;
    const elev = values[gridIdx] ?? minElevation;
    const t = (elev - minElevation) / elevRange;

    hypsometricColor(t, elev, color);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

// ─── Hypsometric colour ramp ──────────────────────────────────────────────────

/**
 * Maps a normalised elevation t ∈ [0,1] to a hypsometric colour.
 *
 * Breakpoints (approximate):
 *   0.00 → deep water blue-green    (#1a3a5c)
 *   0.05 → lowland green            (#2d6a2f)
 *   0.25 → mid-elevation green      (#5a8a3f)
 *   0.45 → highland yellow-green    (#8aaa50)
 *   0.60 → sub-alpine tan           (#a0855a)
 *   0.75 → alpine brown             (#7a5c3a)
 *   0.88 → rocky grey               (#8a8a8a)
 *   1.00 → snow white               (#f0f0f0)
 */
const RAMP: Array<[number, THREE.Color]> = [
  [0.00, new THREE.Color(0x1a3a5c)],
  [0.04, new THREE.Color(0x2a5a3a)],
  [0.08, new THREE.Color(0x2d6a2f)],
  [0.25, new THREE.Color(0x5a8a3f)],
  [0.45, new THREE.Color(0x8aaa50)],
  [0.60, new THREE.Color(0xa0855a)],
  [0.75, new THREE.Color(0x7a5c3a)],
  [0.88, new THREE.Color(0x8a8a8a)],
  [0.94, new THREE.Color(0xc8c8c8)],
  [1.00, new THREE.Color(0xf0f0f0)],
];

function hypsometricColor(t: number, _elev: number, out: THREE.Color): void {
  // Find surrounding stops
  for (let i = 1; i < RAMP.length; i++) {
    const [t1, c1] = RAMP[i];
    const [t0, c0] = RAMP[i - 1];
    if (t <= t1) {
      const alpha = (t - t0) / (t1 - t0);
      out.copy(c0).lerp(c1, alpha);
      return;
    }
  }
  out.copy(RAMP[RAMP.length - 1][1]);
}

// ─── Weather overlay colour writers ──────────────────────────────────────────

/**
 * Blends hypsometric vertex colours with a temperature-based tint.
 * The blend is stronger on flat lowlands (t ≈ 0) and softens at peaks.
 */
export function applyTemperatureOverlay(
  geo: THREE.BufferGeometry,
  grid: ElevationGrid,
  tempC: number,
): void {
  const { values, resolution, minElevation, maxElevation } = grid;
  const elevRange = Math.max(maxElevation - minElevation, 1);
  const count = (geo.attributes.position as THREE.BufferAttribute).count;
  const colorAttr = geo.attributes.color as THREE.BufferAttribute;
  if (!colorAttr) return;

  const base = new THREE.Color();
  const tint = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / resolution);
    const col = i % resolution;
    const elev = values[row * resolution + col] ?? minElevation;
    const t = (elev - minElevation) / elevRange;

    hypsometricColor(t, elev, base);
    temperatureColorInternal(tempC, tint);

    // Blend: 50% temperature tint at t=0, fades to 15% at t=1
    const blend = 0.50 - t * 0.35;
    base.lerp(tint, blend);

    colorAttr.array[i * 3]     = base.r;
    colorAttr.array[i * 3 + 1] = base.g;
    colorAttr.array[i * 3 + 2] = base.b;
  }
}

/**
 * Blends hypsometric colours with a precipitation tint (blue-cyan).
 */
export function applyPrecipitationOverlay(
  geo: THREE.BufferGeometry,
  grid: ElevationGrid,
  precipMm: number,
): void {
  const { values, resolution, minElevation, maxElevation } = grid;
  const elevRange = Math.max(maxElevation - minElevation, 1);
  const count = (geo.attributes.position as THREE.BufferAttribute).count;
  const colorAttr = geo.attributes.color as THREE.BufferAttribute;
  if (!colorAttr) return;

  const base = new THREE.Color();
  const wet  = new THREE.Color(0x1a6aaa);
  const blend = Math.min(0.55, precipMm / 10 + 0.15);

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / resolution);
    const col = i % resolution;
    const elev = values[row * resolution + col] ?? minElevation;
    const t = (elev - minElevation) / elevRange;

    hypsometricColor(t, elev, base);
    base.lerp(wet, blend * (1 - t * 0.5));

    colorAttr.array[i * 3]     = base.r;
    colorAttr.array[i * 3 + 1] = base.g;
    colorAttr.array[i * 3 + 2] = base.b;
  }
}

/**
 * Returns a THREE.Color representing a temperature value for weather overlay.
 * Cold (-30°C) → deep blue, warm (45°C) → deep red.
 */
export function temperatureColor(tempC: number, out: THREE.Color): void {
  temperatureColorInternal(tempC, out);
}

function temperatureColorInternal(tempC: number, out: THREE.Color): void {
  const t = Math.max(0, Math.min(1, (tempC + 30) / 75));
  const TEMP_RAMP: Array<[number, THREE.Color]> = [
    [0.0, new THREE.Color(0x0a1a7a)],
    [0.2, new THREE.Color(0x2288dd)],
    [0.4, new THREE.Color(0x44ddaa)],
    [0.55, new THREE.Color(0xffee44)],
    [0.7, new THREE.Color(0xff8822)],
    [1.0, new THREE.Color(0xcc1100)],
  ];
  for (let i = 1; i < TEMP_RAMP.length; i++) {
    const [t1, c1] = TEMP_RAMP[i];
    const [t0, c0] = TEMP_RAMP[i - 1];
    if (t <= t1) {
      out.copy(c0).lerp(c1, (t - t0) / (t1 - t0));
      return;
    }
  }
  out.copy(TEMP_RAMP[TEMP_RAMP.length - 1][1]);
}

// Export the internal ramp stops so ElevationLegend can render them
export const HYPSOMETRIC_RAMP_STOPS: Array<[number, string]> = [
  [0,    '#1a3a5c'],
  [0.04, '#2a5a3a'],
  [0.08, '#2d6a2f'],
  [0.25, '#5a8a3f'],
  [0.45, '#8aaa50'],
  [0.60, '#a0855a'],
  [0.75, '#7a5c3a'],
  [0.88, '#8a8a8a'],
  [0.94, '#c8c8c8'],
  [1.00, '#f0f0f0'],
];
