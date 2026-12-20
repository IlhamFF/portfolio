import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { HeroSculpture } from './HeroSculpture';

function SceneLights({ darkMode, scrollRef }) {
  const bgColor = useRef(new THREE.Color(darkMode ? '#0A0908' : '#EDE9E1'));
  const targetBg = useRef(new THREE.Color());
  const pointRef = useRef();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollRef.current;
    const inCinema = p > 0.42 && p < 0.70;
    const effectiveDark = darkMode || inCinema;

    targetBg.current.set(effectiveDark ? '#0A0908' : '#EDE9E1');
    bgColor.current.lerp(targetBg.current, Math.min(1, dt * 3.5));
    state.scene.background = bgColor.current;

    if (pointRef.current) {
      const targetInt = effectiveDark ? 3.8 : 1.8;
      pointRef.current.intensity = THREE.MathUtils.damp(pointRef.current.intensity, targetInt, 3.5, dt);
    }
  });

  return (
    <>
      <hemisphereLight args={['#FFF5E8', '#1A1612', darkMode ? 0.65 : 1.35]} />
      <directionalLight position={[5, 6, 5]} intensity={darkMode ? 1.8 : 2.4} color="#FFF6EA" />
      <directionalLight position={[-5, -3, -4]} intensity={1.4} color="#F08A38" />
      <pointLight ref={pointRef} position={[0, 0, 1.8]} color="#FF9B42" distance={10} intensity={2.6} />
    </>
  );
}

export function Experience3D({ scrollRef, darkMode }) {
  return (
    <div className="canvas-backdrop" aria-hidden="true">
      <Canvas
        dpr={[1, 1.25]}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
      >
        <SceneLights darkMode={darkMode} scrollRef={scrollRef} />
        <HeroSculpture scrollRef={scrollRef} darkMode={darkMode} />
        <Sparkles
          count={26}
          scale={[10, 6.5, 5]}
          size={2}
          speed={0.3}
          opacity={darkMode ? 0.42 : 0.25}
          color={darkMode ? '#F08A38' : '#D94E1F'}
        />
      </Canvas>
    </div>
  );
}
