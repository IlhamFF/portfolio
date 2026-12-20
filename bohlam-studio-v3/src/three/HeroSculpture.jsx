import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Optimized Procedural 3D Cinema Prime Lens + Tungsten Bohlam Core + 7-Blade Aperture.
 * Zero transmission FBO passes -> 60fps smooth even on integrated laptop GPUs.
 */
export function HeroSculpture({ scrollRef, darkMode }) {
  const rootRef = useRef();
  const apertureGroupRef = useRef();
  const filamentRef = useRef();
  const ringOuterRef = useRef();
  const ringInnerRef = useRef();

  const blades = useMemo(
    () => Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2),
    []
  );

  const knurls = useMemo(
    () => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollRef.current;
    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    if (rootRef.current) {
      let targetX = 0;
      let targetY = 0;
      let targetZ = 0;
      let targetRotY = p * Math.PI * 3.0;
      let targetRotX = 0.22;
      let targetScale = 1;

      if (p < 0.2) {
        const k = p / 0.2;
        targetX = THREE.MathUtils.lerp(0.0, -2.1, k);
        targetY = THREE.MathUtils.lerp(0.12, 0.35, k);
        targetZ = THREE.MathUtils.lerp(0.2, -0.9, k);
        targetRotX = THREE.MathUtils.lerp(0.18, 0.45, k);
        targetScale = THREE.MathUtils.lerp(1.06, 0.82, k);
      } else if (p < 0.46) {
        const k = (p - 0.2) / 0.26;
        targetX = THREE.MathUtils.lerp(-2.1, 2.2, k);
        targetY = THREE.MathUtils.lerp(0.35, -0.3, k);
        targetZ = THREE.MathUtils.lerp(-0.9, -0.6, k);
        targetRotX = THREE.MathUtils.lerp(0.45, -0.22, k);
        targetScale = THREE.MathUtils.lerp(0.82, 0.94, k);
      } else if (p < 0.72) {
        const k = (p - 0.46) / 0.26;
        targetX = THREE.MathUtils.lerp(2.2, -1.8, k);
        targetY = THREE.MathUtils.lerp(-0.3, 0.22, k);
        targetZ = THREE.MathUtils.lerp(-0.6, -1.0, k);
        targetRotX = THREE.MathUtils.lerp(-0.22, 0.32, k);
        targetScale = THREE.MathUtils.lerp(0.94, 0.88, k);
      } else {
        const k = (p - 0.72) / 0.28;
        targetX = THREE.MathUtils.lerp(-1.8, 0.0, k);
        targetY = THREE.MathUtils.lerp(0.22, 0.0, k);
        targetZ = THREE.MathUtils.lerp(-1.0, 0.4, k);
        targetRotX = THREE.MathUtils.lerp(0.32, 0.08, k);
        targetScale = THREE.MathUtils.lerp(0.88, 1.1, k);
      }

      const floatY = Math.sin(t * 1.1) * 0.12;
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX + pointerX * 0.4, 4, dt);
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, targetY + floatY + pointerY * 0.25, 4, dt);
      rootRef.current.position.z = THREE.MathUtils.damp(rootRef.current.position.z, targetZ, 4, dt);

      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY + pointerX * 0.3 + t * 0.14, 3.5, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX - pointerY * 0.2, 3.5, dt);

      const s = THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 4, dt);
      rootRef.current.scale.setScalar(s);
    }

    if (apertureGroupRef.current) {
      apertureGroupRef.current.rotation.z = t * 0.22 + p * Math.PI * 2;
    }
    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.16;
      ringOuterRef.current.rotation.z = t * 0.16 + p * 2.8;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.y = -t * 0.28 - p * 2.2;
      ringInnerRef.current.rotation.x = Math.cos(t * 0.32) * 0.26;
    }
    if (filamentRef.current) {
      const targetEmissive = darkMode ? 2.6 + Math.sin(t * 2.2) * 0.4 : 1.3 + Math.sin(t * 2.2) * 0.2;
      filamentRef.current.emissiveIntensity = THREE.MathUtils.damp(
        filamentRef.current.emissiveIntensity,
        targetEmissive,
        4,
        dt
      );
    }
  });

  return (
    <group ref={rootRef}>
      {/* Outer Anodized Cinema Lens Barrel */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.38, 1.48, 1.32, 32, 1, true]} />
        <meshStandardMaterial
          color={darkMode ? '#181715' : '#262420'}
          metalness={0.82}
          roughness={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Front Brushed Brass / Tungsten Focus Ring */}
      <mesh position={[0, 0, 0.65]}>
        <torusGeometry args={[1.38, 0.055, 14, 48]} />
        <meshStandardMaterial color="#E68A3C" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Rear Mount Ring */}
      <mesh position={[0, 0, -0.65]}>
        <torusGeometry args={[1.48, 0.055, 12, 48]} />
        <meshStandardMaterial color="#8A8277" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Focus Gear Knurls */}
      <group>
        {knurls.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.44, Math.sin(angle) * 1.44, 0.1]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[0.06, 0.05, 0.34]} />
            <meshStandardMaterial color="#2E2B27" metalness={0.75} roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* Front Optical Glass Element (Lightweight Glossy Glass — No FBO transmission!) */}
      <mesh position={[0, 0, 0.45]}>
        <sphereGeometry args={[1.28, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.34]} />
        <meshStandardMaterial
          color={darkMode ? '#FFD8B0' : '#FFFFFF'}
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.18}
          depthWrite={false}
        />
      </mesh>

      {/* 7-Blade Mechanical Aperture Ring */}
      <group ref={apertureGroupRef} position={[0, 0, 0.1]}>
        {blades.map((angle, i) => (
          <group key={i} rotation={[0, 0, angle]}>
            <mesh position={[0.72, 0.22, 0]} rotation={[0, 0, -0.42]}>
              <boxGeometry args={[0.76, 0.24, 0.03]} />
              <meshStandardMaterial color="#1F1D1B" metalness={0.82} roughness={0.26} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Inner Glowing Tungsten "Bohlam" Filament Core */}
      <mesh position={[0, 0, -0.08]}>
        <torusKnotGeometry args={[0.36, 0.045, 48, 8, 2, 3]} />
        <meshStandardMaterial
          ref={filamentRef}
          color="#FFAD5A"
          emissive="#F07B24"
          emissiveIntensity={2.4}
          toneMapped={false}
        />
      </mesh>

      {/* Inner Warm Glass Bulb Housing (Lightweight) */}
      <mesh position={[0, 0, -0.08]}>
        <sphereGeometry args={[0.58, 20, 16]} />
        <meshStandardMaterial
          color="#FFE2C2"
          transparent
          opacity={0.18}
          roughness={0.1}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>

      {/* Orbiting Precision Gimbal Rings */}
      <mesh ref={ringOuterRef}>
        <torusGeometry args={[2.15, 0.015, 10, 64]} />
        <meshStandardMaterial
          color={darkMode ? '#F08A38' : '#D94E1F'}
          emissive={darkMode ? '#F08A38' : '#D94E1F'}
          emissiveIntensity={darkMode ? 0.85 : 0.35}
          metalness={0.75}
          roughness={0.25}
        />
      </mesh>

      <mesh ref={ringInnerRef}>
        <torusGeometry args={[1.82, 0.01, 8, 56]} />
        <meshStandardMaterial
          color={darkMode ? '#F1ECE3' : '#141311'}
          metalness={0.65}
          roughness={0.35}
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}
