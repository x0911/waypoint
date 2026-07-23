'use client';

/**
 * HeroScene — the Three.js / R3F scene powering the landing page hero.
 *
 * Rendered inside a next/dynamic import (ssr:false) from Hero3D.tsx so that
 * the Three.js bundle never lands in the critical SSR HTML.
 *
 * Design:
 *  - Wireframe icosahedron globe, radius 1.5
 *  - 5 glowing waypoint pin spheres at real lat/lng positions
 *  - Animated great-circle arc lines between consecutive pins
 *  - Continuous Y-axis rotation via useFrame — disabled when reducedMotion
 *  - Colors sourced from CSS custom properties (primary / accent tokens)
 *  - Soft ambient + directional key light + rim light
 */

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { useRef, useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// ─── Helpers ────────────────────────────────────────────────────

/** Read a CSS custom property and wrap it in hsl(). */
function getCSSColor(varName: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return raw ? `hsl(${raw})` : fallback;
}

/**
 * Convert geographic lat/lng (degrees) to a point on the unit sphere.
 * Standard spherical → Cartesian with a right-hand coordinate system.
 */
function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/**
 * Produce N equally-spaced points along the great circle between two
 * unit-sphere vectors (SLERP interpolation).
 */
function greatCirclePoints(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  steps: number,
): Array<[number, number, number]> {
  const aNorm = a.clone().normalize();
  const bNorm = b.clone().normalize();
  const pts: Array<[number, number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = new THREE.Vector3().copy(aNorm).lerp(bNorm, t).normalize().multiplyScalar(radius * 1.05);
    pts.push([v.x, v.y, v.z]);
  }
  return pts;
}

// ─── Constants ──────────────────────────────────────────────────

const GLOBE_RADIUS = 1.5;
const ARC_STEPS = 60;
const ROTATION_SPEED = 0.12; // radians per second

/** Named waypoints with their lat/lng positions. */
const WAYPOINTS: Array<{ name: string; lat: number; lng: number }> = [
  { name: 'Paris',     lat:  48.8566,   lng:   2.3522  },
  { name: 'Tokyo',     lat:  35.6762,   lng: 139.6503  },
  { name: 'New York',  lat:  40.7128,   lng: -74.0060  },
  { name: 'Cape Town', lat: -33.9249,   lng:  18.4241  },
  { name: 'Sydney',    lat: -33.8688,   lng: 151.2093  },
];

// ─── Sub-components ─────────────────────────────────────────────

interface GlobeProps {
  color: string;
}

function Globe({ color }: GlobeProps) {
  return (
    <mesh>
      <icosahedronGeometry args={[GLOBE_RADIUS, 3]} />
      <meshBasicMaterial wireframe color={color} opacity={0.35} transparent />
    </mesh>
  );
}

interface PinProps {
  position: THREE.Vector3;
  color: string;
}

function Pin({ position, color }: PinProps) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.045, 10, 10]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={2}
        roughness={0.1}
        metalness={0.3}
      />
    </mesh>
  );
}

interface ArcProps {
  fullPoints: Array<[number, number, number]>;
  progress: number; // 0–1
  color: string;
}

function Arc({ fullPoints, progress, color }: ArcProps) {
  const count = Math.max(2, Math.ceil(progress * fullPoints.length));
  const visiblePoints = fullPoints.slice(0, count);

  if (visiblePoints.length < 2) return null;

  return (
    <Line
      points={visiblePoints}
      color={color}
      lineWidth={1.5}
      transparent
      opacity={0.7}
    />
  );
}

// ─── Animated scene content ─────────────────────────────────────

interface SceneContentProps {
  reducedMotion: boolean;
  globeColor: string;
  pinColor: string;
  arcColor: string;
}

function SceneContent({ reducedMotion, globeColor, pinColor, arcColor }: SceneContentProps) {
  const groupRef = useRef<THREE.Group>(null);
  // Individual arc progress values 0–1
  const arcProgressRef = useRef<number[]>([]);

  /** Pre-computed 3D positions for each waypoint. */
  const pinPositions = useMemo(
    () => WAYPOINTS.map(({ lat, lng }) => latLngToVec3(lat, lng, GLOBE_RADIUS)),
    [],
  );

  /** Pre-computed full great-circle point arrays for each arc. */
  const arcFullPoints = useMemo(() => {
    return pinPositions.map((pos, i) => {
      const next = pinPositions[(i + 1) % pinPositions.length];
      return greatCirclePoints(pos, next, GLOBE_RADIUS, ARC_STEPS);
    });
  }, [pinPositions]);

  // State that triggers re-renders for arc animation
  const [arcProgresses, setArcProgresses] = useState<number[]>(() =>
    arcFullPoints.map(() => (reducedMotion ? 1 : 0)),
  );

  // Initialize ref to match state
  useEffect(() => {
    arcProgressRef.current = arcFullPoints.map(() => (reducedMotion ? 1 : 0));
    setArcProgresses(arcProgressRef.current.slice());
  }, [reducedMotion, arcFullPoints]);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;

    // Globe rotation
    if (!reducedMotion) {
      groupRef.current.rotation.y += ROTATION_SPEED * delta;
    }

    // Arc draw-on animation — advance sequentially
    if (!reducedMotion) {
      let allDone = true;
      const SPEED = 0.6; // full arc in ~1.7 s
      const updated = arcProgressRef.current.map((p, i) => {
        // Only advance this arc if all previous arcs are done
        const prev = arcProgressRef.current[i - 1];
        if (i > 0 && (prev ?? 1) < 0.8) return p;
        const next = Math.min(1, p + delta * SPEED);
        if (next < 1) allDone = false;
        return next;
      });
      arcProgressRef.current = updated;
      if (!allDone) {
        setArcProgresses(updated.slice());
      }
    }
  });

  return (
    <group ref={groupRef}>
      <Globe color={globeColor} />
      {pinPositions.map((pos, i) => (
        <Pin key={WAYPOINTS[i].name} position={pos} color={pinColor} />
      ))}
      {arcFullPoints.map((pts, i) => (
        <Arc
          key={i}
          fullPoints={pts}
          progress={arcProgresses[i] ?? 0}
          color={arcColor}
        />
      ))}
    </group>
  );
}

// ─── Color reader component (runs inside Canvas context) ─────────

interface ThemeColorsReaderProps {
  onColors: (g: string, p: string, a: string) => void;
}

function ThemeColorsReader({ onColors }: ThemeColorsReaderProps) {
  // Read colors once on mount (after hydration)
  const { gl } = useThree();
  useEffect(() => {
    if (!gl) return;
    const globe = getCSSColor('--primary', 'hsl(205 80% 44%)');
    const pin   = getCSSColor('--accent',  'hsl(32 90% 55%)');
    const arc   = getCSSColor('--primary', 'hsl(205 80% 44%)');
    onColors(globe, pin, arc);
  }, [gl, onColors]);
  return null;
}

// ─── Main exported scene (includes <Canvas>) ───────────────────

export default function HeroScene() {
  const reducedMotion = useReducedMotion();
  const [globeColor, setGlobeColor] = useState('hsl(205 80% 44%)');
  const [pinColor,   setPinColor]   = useState('hsl(32 90% 55%)');
  const [arcColor,   setArcColor]   = useState('hsl(205 80% 44%)');

  const handleColors = (g: string, p: string, a: string) => {
    setGlobeColor(g);
    setPinColor(p);
    setArcColor(a);
  };

  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 55 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
    >
      {/* Lights */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
      <directionalLight position={[-5, -3, -5]} intensity={0.4} color={pinColor} />

      {/* Color reader */}
      <ThemeColorsReader onColors={handleColors} />

      {/* Scene */}
      <SceneContent
        reducedMotion={reducedMotion}
        globeColor={globeColor}
        pinColor={pinColor}
        arcColor={arcColor}
      />

      {/* Subtle orbit for mouse interaction — no auto-rotate (handled by useFrame) */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={!reducedMotion}
        autoRotate={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={(3 * Math.PI) / 4}
      />
    </Canvas>
  );
}
