import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import type { ElevationGrid } from '../types';
import {
  buildTerrainGeometry,
  applyHypsometricColors,
  applyTemperatureOverlay,
  applyPrecipitationOverlay,
} from '../utils/terrain';

interface WindOverlay {
  speed: number;
  dir: number;
}

interface TerrainMeshProps {
  grid: ElevationGrid;
  wireframe?: boolean;
  temperatureOverlay?: number | null;   // °C, or null = off
  precipOverlay?: number | null;        // mm, or null = off
  windOverlay?: WindOverlay | null;
}

export function TerrainMesh({
  grid,
  wireframe = false,
  temperatureOverlay = null,
  precipOverlay = null,
}: TerrainMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef  = useRef<THREE.MeshStandardMaterial>(null);

  // Build base geometry with hypsometric colours
  const geometry = useMemo(() => {
    const geo = buildTerrainGeometry(grid);
    applyHypsometricColors(geo, grid);
    return geo;
  }, [grid]);

  // Dispose on unmount / change
  useEffect(() => {
    return () => { geometry.dispose(); };
  }, [geometry]);

  // Apply weather overlay by blending into the colour attribute
  useEffect(() => {
    if (!geometry) return;

    if (temperatureOverlay !== null) {
      applyTemperatureOverlay(geometry, grid, temperatureOverlay);
    } else if (precipOverlay !== null) {
      applyPrecipitationOverlay(geometry, grid, precipOverlay);
    } else {
      // Reset to pure hypsometric
      applyHypsometricColors(geometry, grid);
    }

    const attr = geometry.attributes.color as THREE.BufferAttribute;
    if (attr) attr.needsUpdate = true;
  }, [geometry, grid, temperatureOverlay, precipOverlay]);

  return (
    <mesh ref={meshRef} geometry={geometry} receiveShadow castShadow>
      <meshStandardMaterial
        ref={matRef}
        vertexColors
        wireframe={wireframe}
        roughness={0.82}
        metalness={0.0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/** Subtle world-space grid reference */
export function GridFloor() {
  return (
    <gridHelper
      args={[22, 44, '#1a1e2e', '#12151f']}
      position={[0, -0.04, 0]}
    />
  );
}
