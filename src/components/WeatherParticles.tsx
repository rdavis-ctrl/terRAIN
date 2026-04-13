import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WeatherOverlay } from '../types';

const TERRAIN_HALF = 5; // half of TERRAIN_SIZE

// ─── Rain ─────────────────────────────────────────────────────────────────────

interface RainProps {
  count?: number;
  intensity: number; // 0–1
}

export function RainParticles({ count = 800, intensity }: RainProps) {
  const ref = useRef<THREE.Points>(null);
  const velocities = useRef<Float32Array>(new Float32Array(count));

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
      pos[i * 3 + 1] = Math.random() * 6 + 1;
      pos[i * 3 + 2] = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
      vel[i] = 0.04 + Math.random() * 0.04;
    }
    velocities.current = vel;
    return pos;
  }, [count]);

  useFrame(() => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const vel = velocities.current;
    for (let i = 0; i < count; i++) {
      pos.array[i * 3 + 1] -= vel[i] * (0.5 + intensity);
      if ((pos.array[i * 3 + 1] as number) < -0.5) {
        pos.array[i * 3]     = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
        pos.array[i * 3 + 1] = 6 + Math.random() * 2;
        pos.array[i * 3 + 2] = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
      }
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#88ccff"
        size={0.025}
        transparent
        opacity={0.55 * intensity}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// ─── Snow ─────────────────────────────────────────────────────────────────────

export function SnowParticles({ count = 600 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const drifts = useRef<Float32Array>(new Float32Array(count));

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const dr  = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
      pos[i * 3 + 1] = Math.random() * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
      dr[i] = (Math.random() - 0.5) * 0.008;
    }
    drifts.current = dr;
    return pos;
  }, [count]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.getElapsedTime();
    const dr = drifts.current;
    for (let i = 0; i < count; i++) {
      pos.array[i * 3]     = (pos.array[i * 3] as number) + dr[i] + Math.sin(t * 0.5 + i) * 0.001;
      pos.array[i * 3 + 1] = (pos.array[i * 3 + 1] as number) - 0.008;
      if ((pos.array[i * 3 + 1] as number) < -0.5) {
        pos.array[i * 3]     = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
        pos.array[i * 3 + 1] = 8 + Math.random() * 2;
        pos.array[i * 3 + 2] = (Math.random() - 0.5) * TERRAIN_HALF * 2.4;
      }
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ddeeff"
        size={0.055}
        transparent
        opacity={0.7}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// ─── Wind arrows ─────────────────────────────────────────────────────────────

interface WindProps {
  speed: number;       // km/h
  direction: number;   // meteorological degrees (0=N, 90=E, 180=S, 270=W)
}

export function WindParticles({ speed, direction }: WindProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const COUNT = 120;

  // Convert met degrees → XZ vector (met: 0=wind FROM north → blows south → +Z)
  const radMet = (direction * Math.PI) / 180;
  const dx =  Math.sin(radMet);   // +X = East
  const dz =  Math.cos(radMet);   // +Z = South

  const { positions, phases } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const phases    = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * TERRAIN_HALF * 2;
      positions[i * 3 + 1] = 0.4 + Math.random() * 3.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * TERRAIN_HALF * 2;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, phases };
  }, []);

  // Arrow geometry pointing along +Z, we'll rotate each instance
  const arrowGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const verts = new Float32Array([
      0, 0, -0.18,  // tail
      0, 0,  0.18,  // head
      -0.05, 0, 0.05,  // left wing
       0.05, 0, 0.05,  // right wing
    ]);
    g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    g.setIndex([0, 1, 2, 0, 1, 3]);
    return g;
  }, []);

  const normSpeed = Math.min(speed / 120, 1);
  const vel = 0.02 + normSpeed * 0.06;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const dummy = new THREE.Object3D();

    for (let i = 0; i < COUNT; i++) {
      const phase = phases[i];
      const alpha = ((t * vel * 0.5 + phase) % 1);

      // Move along wind direction, wrapping
      let px = positions[i * 3]     + dx * alpha * TERRAIN_HALF * 2;
      let pz = positions[i * 3 + 2] + dz * alpha * TERRAIN_HALF * 2;

      // Wrap around terrain bounds
      const half = TERRAIN_HALF * 1.1;
      if (px >  half) px -= half * 2;
      if (px < -half) px += half * 2;
      if (pz >  half) pz -= half * 2;
      if (pz < -half) pz += half * 2;

      const py = positions[i * 3 + 1];
      const fade = alpha < 0.1 ? alpha / 0.1 : alpha > 0.9 ? (1 - alpha) / 0.1 : 1;

      dummy.position.set(px, py, pz);
      // Rotate so +Z aligns with wind direction
      dummy.rotation.y = radMet;
      dummy.scale.setScalar(0.6 + normSpeed * 0.4);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);

      // Fade colour opacity via instance colour
      const c = new THREE.Color().setHSL(0.58, 0.7, 0.55 + normSpeed * 0.2);
      c.multiplyScalar(fade);
      ref.current.setColorAt(i, c);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[arrowGeo, undefined, COUNT]}>
      <meshBasicMaterial
        color="#6ab4ff"
        transparent
        opacity={0.65}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────

interface WeatherParticlesProps {
  weathercode: number;
  windspeed: number;
  winddirection: number;
  precipitation: number;
  overlay: WeatherOverlay;
}

export function WeatherParticles({
  weathercode,
  windspeed,
  winddirection,
  precipitation,
  overlay,
}: WeatherParticlesProps) {
  const isRain = weathercode >= 51 && weathercode <= 82;
  const isSnow = weathercode >= 71 && weathercode <= 77;
  const isThunder = weathercode >= 95;
  const precIntensity = Math.min(1, (precipitation > 0 ? precipitation : isRain ? 0.5 : 0) / 5);

  return (
    <>
      {/* Wind always shown when wind overlay is active */}
      {overlay === 'wind' && windspeed > 2 && (
        <WindParticles speed={windspeed} direction={winddirection} />
      )}

      {/* Precipitation particles based on weather code */}
      {(overlay === 'precipitation' || overlay === 'none') && isSnow && (
        <SnowParticles />
      )}
      {(overlay === 'precipitation' || overlay === 'none') && isRain && !isSnow && (
        <RainParticles intensity={Math.max(0.2, precIntensity)} />
      )}
      {(overlay === 'precipitation' || overlay === 'none') && isThunder && (
        <RainParticles count={1200} intensity={0.9} />
      )}
    </>
  );
}
