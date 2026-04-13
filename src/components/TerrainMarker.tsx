import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ElevationGrid } from '../types';
import { useAppStore } from '../store/useAppStore';
import { CATEGORY_COLORS } from '../data/events';
import { HEIGHT_SCALE } from '../utils/terrain';

interface TerrainMarkerProps {
  grid: ElevationGrid;
}

/** Samples the terrain elevation at the centre of the grid (the event epicentre) */
function sampleCentreHeight(grid: ElevationGrid): number {
  const mid = Math.floor(grid.resolution / 2);
  const idx = mid * grid.resolution + mid;
  const elev = grid.values[idx] ?? grid.minElevation;
  const t = (elev - grid.minElevation) / Math.max(grid.maxElevation - grid.minElevation, 1);
  return t * HEIGHT_SCALE;
}

export function TerrainMarker({ grid }: TerrainMarkerProps) {
  const { activeEvent } = useAppStore();
  const color = CATEGORY_COLORS[activeEvent.category] ?? '#4a9eff';
  const threeColor = new THREE.Color(color);

  const pinRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const baseY = sampleCentreHeight(grid) + 0.05;
  const pinY  = baseY + 0.35;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Hovering bob
    if (pinRef.current) {
      pinRef.current.position.y = pinY + Math.sin(t * 1.8) * 0.06;
    }

    // Expanding pulse rings
    if (ring1Ref.current) {
      const s1 = 1 + ((t * 0.8) % 1) * 1.6;
      ring1Ref.current.scale.setScalar(s1);
      (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity =
        Math.max(0, 0.55 - ((t * 0.8) % 1) * 0.55);
    }
    if (ring2Ref.current) {
      const s2 = 1 + (((t * 0.8) + 0.5) % 1) * 1.6;
      ring2Ref.current.scale.setScalar(s2);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity =
        Math.max(0, 0.55 - (((t * 0.8) + 0.5) % 1) * 0.55);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Pulse rings on terrain surface */}
      <mesh ref={ring1Ref} position={[0, baseY + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.18, 32]} />
        <meshBasicMaterial color={threeColor} transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, baseY + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.18, 32]} />
        <meshBasicMaterial color={threeColor} transparent side={THREE.DoubleSide} />
      </mesh>

      {/* Vertical stem */}
      <mesh position={[0, baseY + 0.175, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.35, 8]} />
        <meshBasicMaterial color={threeColor} />
      </mesh>

      {/* Glowing sphere */}
      <mesh ref={pinRef} position={[0, pinY, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial
          color={threeColor}
          emissive={threeColor}
          emissiveIntensity={1.2}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      {/* Point light from the sphere */}
      <pointLight
        position={[0, pinY, 0]}
        color={threeColor}
        intensity={1.8}
        distance={3.5}
        decay={2}
      />
    </group>
  );
}
