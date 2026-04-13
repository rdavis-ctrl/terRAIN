import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Sky, Stars } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { TerrainMesh, GridFloor } from './TerrainMesh';
import { TerrainMarker } from './TerrainMarker';
import { WeatherParticles } from './WeatherParticles';
import { useElevation } from '../hooks/useElevation';
import { useWeather } from '../hooks/useWeather';
import { useAppStore } from '../store/useAppStore';

// ─── Camera fly-to ────────────────────────────────────────────────────────────

const DEFAULT_CAM_POS = new THREE.Vector3(7, 5.5, 8.5);
const DEFAULT_TARGET  = new THREE.Vector3(0, 1.0, 0);

function CameraController() {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const cameraVersion = useAppStore((s) => s.cameraVersion);
  const targetPos = useRef(DEFAULT_CAM_POS.clone());
  const targetLook = useRef(DEFAULT_TARGET.clone());
  const flying = useRef(false);

  // When a new event is selected, reset the fly-to targets and start lerping
  useEffect(() => {
    targetPos.current.copy(DEFAULT_CAM_POS);
    targetLook.current.copy(DEFAULT_TARGET);
    flying.current = true;
  }, [cameraVersion]);

  useFrame(() => {
    if (!flying.current) return;
    const ctrl = controlsRef.current;

    camera.position.lerp(targetPos.current, 0.06);
    if (ctrl) ctrl.target.lerp(targetLook.current, 0.08);

    // Stop animating once close enough
    if (
      camera.position.distanceTo(targetPos.current) < 0.01 &&
      (!ctrl || ctrl.target.distanceTo(targetLook.current) < 0.01)
    ) {
      camera.position.copy(targetPos.current);
      if (ctrl) ctrl.target.copy(targetLook.current);
      flying.current = false;
    }

    if (ctrl) ctrl.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={1.5}
      maxDistance={24}
      maxPolarAngle={Math.PI / 2.05}
      target={DEFAULT_TARGET.toArray()}
      zoomSpeed={0.8}
      rotateSpeed={0.6}
      panSpeed={0.5}
    />
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────

function TerrainScene() {
  const { bbox, center, setTerrainLoading, showWeatherOverlay, weatherOverlay,
          weatherData, setWeatherData, wireframe } = useAppStore();

  const { grid, loading } = useElevation(bbox);

  // Always fetch weather for the active location (feeds the overlay + panel)
  const { data: freshWeather } = useWeather(center);
  useEffect(() => {
    if (freshWeather) setWeatherData(freshWeather);
  }, [freshWeather, setWeatherData]);

  useEffect(() => {
    setTerrainLoading(loading);
  }, [loading, setTerrainLoading]);

  const overlayTemp = (showWeatherOverlay && weatherOverlay === 'temperature' && weatherData)
    ? weatherData.current.temperature
    : null;
  const overlayPrecip = (showWeatherOverlay && weatherOverlay === 'precipitation' && weatherData)
    ? weatherData.current.precipitation
    : null;

  return (
    <>
      {/* ── Lighting ─────────────────────────────────────────────────────── */}
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[8, 14, 6]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={40}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight position={[-5, 6, -5]} intensity={0.35} color="#b0c8ff" />
      <hemisphereLight args={['#1a2a4a', '#0a1520', 0.5]} />

      {/* ── Sky ─────────────────────────────────────────────────────────── */}
      <Sky
        distance={450000}
        sunPosition={[0.5, 0.12, -1]}
        inclination={0.52}
        azimuth={0.25}
        rayleigh={2.2}
      />
      <Stars radius={120} depth={60} count={2500} factor={3} fade speed={0.3} />

      {/* ── Terrain ─────────────────────────────────────────────────────── */}
      {grid && (
        <TerrainMesh
          grid={grid}
          wireframe={wireframe}
          temperatureOverlay={overlayTemp}
          precipOverlay={overlayPrecip}
          windOverlay={
            showWeatherOverlay && weatherOverlay === 'wind' && weatherData
              ? { speed: weatherData.current.windspeed, dir: weatherData.current.winddirection }
              : null
          }
        />
      )}
      <GridFloor />

      {/* ── Event epicenter marker ───────────────────────────────────────── */}
      {grid && <TerrainMarker grid={grid} />}

      {/* ── Weather particles ────────────────────────────────────────────── */}
      {weatherData && showWeatherOverlay && (
        <WeatherParticles
          weathercode={weatherData.current.weathercode}
          windspeed={weatherData.current.windspeed}
          winddirection={weatherData.current.winddirection}
          precipitation={weatherData.current.precipitation}
          overlay={weatherOverlay}
        />
      )}

      {/* ── Camera ──────────────────────────────────────────────────────── */}
      <CameraController />
    </>
  );
}

// ─── Loading overlay ──────────────────────────────────────────────────────────

function LoadingOverlay() {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 14,
      background: 'rgba(8,9,14,0.72)', backdropFilter: 'blur(4px)',
      pointerEvents: 'none', zIndex: 10,
    }}>
      <div className="spinner" style={{
        width: 34, height: 34,
        border: '2px solid #1e2333',
        borderTopColor: '#4a9eff',
        borderRadius: '50%',
      }} />
      <p style={{ color: '#8892a4', fontSize: 13, letterSpacing: '0.05em' }}>
        Fetching elevation data…
      </p>
    </div>
  );
}

// ─── HUD badges ──────────────────────────────────────────────────────────────

function HudBadges() {
  const { activeEvent, weatherData } = useAppStore();
  const { lat, lon } = activeEvent.location;
  return (
    <>
      {/* Coordinates */}
      <div style={{
        position: 'absolute', bottom: 72, right: 14,
        padding: '4px 10px',
        background: 'rgba(10,11,16,0.85)', border: '1px solid #1e2333',
        borderRadius: 6, color: '#4a5268', fontSize: 11,
        fontFamily: 'monospace', letterSpacing: '0.04em', pointerEvents: 'none',
      }}>
        {lat.toFixed(4)}°&nbsp;&nbsp;{lon.toFixed(4)}°
      </div>

      {/* Live weather badge */}
      {weatherData && (
        <div style={{
          position: 'absolute', bottom: 72, left: 14,
          padding: '4px 10px',
          background: 'rgba(10,11,16,0.85)', border: '1px solid #1e2333',
          borderRadius: 6, color: '#8892a4', fontSize: 11,
          letterSpacing: '0.04em', pointerEvents: 'none',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#4a9eff',
            animation: 'pulse-dot 2s ease-in-out infinite',
          }} />
          {Math.round(weatherData.current.temperature)}°C
          &nbsp;·&nbsp;
          {Math.round(weatherData.current.windspeed)} km/h
        </div>
      )}
    </>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────

export function TerrainViewer() {
  const terrainLoading = useAppStore((s) => s.terrainLoading);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {terrainLoading && <LoadingOverlay />}
      <HudBadges />
      <Canvas
        shadows
        camera={{ position: DEFAULT_CAM_POS.toArray(), fov: 55, near: 0.1, far: 500 }}
        gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping }}
        style={{ background: '#08090e' }}
      >
        <Suspense fallback={null}>
          <TerrainScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
