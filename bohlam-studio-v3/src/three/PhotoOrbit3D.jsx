import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Image as DreiImage, Text } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates a velvety soft radial shadow texture once (zero shadow-map GPU cost).
 */
function useSoftShadowTexture() {
  return useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

const PHOTO_W = 2.64;
const PHOTO_H = 1.76; // Exact 3:2 aspect ratio (minimal crop)
const CARD_W = 2.8;
const CARD_H = 2.24; // 3:2 photo + clean caption strip below
const CARD_DEPTH = 0.11;
const PHOTO_OFFSET_Y = 0.17;

/**
 * Compute continuous modular coverflow distance in [-total/2, total/2].
 */
function wrappedDelta(index, offset, total) {
  let d = (index - offset) % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

function GenreCoverflowCard({
  genre,
  items,
  index,
  total,
  shadowTex,
  onSelectGenre,
  setAnyHovered,
  carouselRef,
}) {
  const outerRef = useRef();
  const cardRef = useRef();
  const shadowRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [thumbIdx, setThumbIdx] = useState(0);

  // Cycle thumbnails inside this genre with staggered timing
  useEffect(() => {
    if (items.length <= 1) return;
    const intervalMs = 2800 + index * 480;
    const id = setInterval(() => {
      setThumbIdx((prev) => (prev + 1) % items.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [items.length, index]);

  const currentPhoto = items[thumbIdx % items.length] || items[0];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { current, velocity } = carouselRef.current;

    const d = wrappedDelta(index, current, total);
    const absD = Math.abs(d);
    const sign = Math.sign(d);

    // Classic 3D stacked coverflow curve — bold hero center card even before hover
    const targetX = d === 0 ? 0 : sign * Math.pow(absD, 0.78) * 2.12;
    const targetZ = 1.12 - Math.pow(absD, 0.88) * 1.04;
    const targetRotY = d === 0 ? 0 : -sign * Math.min(absD, 1.8) * 0.36;
    const baseScale = Math.max(0.62, 1.24 - Math.pow(absD, 0.72) * 0.32);

    if (outerRef.current) {
      outerRef.current.position.x = THREE.MathUtils.damp(outerRef.current.position.x, targetX, 8, dt);
      outerRef.current.position.z = THREE.MathUtils.damp(outerRef.current.position.z, targetZ, 8, dt);
      outerRef.current.rotation.y = THREE.MathUtils.damp(outerRef.current.rotation.y, targetRotY, 8, dt);
    }

    // Gentle living float (staggered wave per card)
    const bob = Math.sin(t * 1.15 + index * 1.05) * 0.065;
    const targetY = bob + (hovered ? 0.14 : 0);
    // Subtle hover grow since the active card is already big
    const targetScale = baseScale * (hovered ? 1.045 : 1.0);

    // Dynamic lean from drag inertia + subtle breathing tilt
    const leanZ = THREE.MathUtils.clamp(velocity * 2.4, -0.16, 0.16) + Math.sin(t * 0.7 + index) * 0.02;
    const leanX = hovered ? -0.07 : Math.cos(t * 0.65 + index) * 0.025;

    if (cardRef.current) {
      cardRef.current.position.y = THREE.MathUtils.damp(cardRef.current.position.y, targetY, 6, dt);
      const s = THREE.MathUtils.damp(cardRef.current.scale.x, targetScale, 8, dt);
      cardRef.current.scale.setScalar(s);
      cardRef.current.rotation.z = THREE.MathUtils.damp(cardRef.current.rotation.z, leanZ, 7, dt);
      cardRef.current.rotation.x = THREE.MathUtils.damp(cardRef.current.rotation.x, leanX, 6, dt);
    }

    if (shadowRef.current) {
      const shadowScale = baseScale * (1.0 - Math.max(0, targetY) * 0.35);
      shadowRef.current.scale.set(
        THREE.MathUtils.damp(shadowRef.current.scale.x, shadowScale, 6, dt),
        THREE.MathUtils.damp(shadowRef.current.scale.y, shadowScale, 6, dt),
        1
      );
      shadowRef.current.material.opacity = THREE.MathUtils.damp(
        shadowRef.current.material.opacity,
        hovered ? 0.36 : Math.max(0.18, 0.68 - absD * 0.16),
        6,
        dt
      );
    }
  });

  if (!currentPhoto) return null;

  const handleClick = (e) => {
    e.stopPropagation();
    if (carouselRef.current.moved >= 8) return;
    const d = wrappedDelta(index, carouselRef.current.current, total);
    if (Math.abs(d) > 0.38) {
      // Bring clicked side card smoothly to center
      carouselRef.current.target = carouselRef.current.current + d;
    } else {
      // Open centered genre in Contact Sheet
      onSelectGenre(genre.id);
    }
  };

  return (
    <group ref={outerRef}>
      {/* Grounded contact shadow directly beneath this 3D card */}
      <mesh
        ref={shadowRef}
        position={[0, -CARD_H / 2 - 0.34, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[CARD_W * 1.15, 0.9]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>

      <group
        ref={cardRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          setAnyHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setAnyHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={handleClick}
      >
        {/* Solid 3D Card Body (real thickness + lit beveled metal sides) */}
        <mesh>
          <boxGeometry args={[CARD_W, CARD_H, CARD_DEPTH]} />
          <meshStandardMaterial
            color={hovered ? '#2A2520' : '#1B1917'}
            metalness={0.72}
            roughness={0.28}
          />
        </mesh>

        {/* Subtle Brushed Tungsten Rim Accent along the thickness */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[CARD_W + 0.028, CARD_H + 0.028, CARD_DEPTH * 0.42]} />
          <meshStandardMaterial
            color={hovered ? '#F08A38' : '#7C624A'}
            metalness={0.85}
            roughness={0.22}
            emissive={hovered ? '#F08A38' : '#000000'}
            emissiveIntensity={hovered ? 0.35 : 0}
          />
        </mesh>

        {/* FRONT FACE: Full uncropped 3:2 Photo + Caption Strip + FrontSide-only Text */}
        <group position={[0, 0, CARD_DEPTH / 2 + 0.004]}>
          <DreiImage
            position={[0, PHOTO_OFFSET_Y, 0]}
            url={currentPhoto.sm}
            scale={[PHOTO_W, PHOTO_H]}
            radius={0.04}
            transparent
            toneMapped={false}
            side={THREE.FrontSide}
          />

          {/* Clean matte caption bar below the 3:2 frame (no text covering the photo) */}
          <mesh position={[0, -CARD_H / 2 + 0.22, 0.002]}>
            <planeGeometry args={[CARD_W - 0.12, 0.38]} />
            <meshStandardMaterial
              color="#141311"
              roughness={0.65}
              metalness={0.15}
              side={THREE.FrontSide}
            />
          </mesh>

          <Text
            position={[-CARD_W / 2 + 0.18, -CARD_H / 2 + 0.22, 0.012]}
            fontSize={0.14}
            color="#F4EFE7"
            anchorX="left"
            anchorY="middle"
            maxWidth={1.65}
            material-side={THREE.FrontSide}
          >
            {genre.label}
          </Text>

          <Text
            position={[CARD_W / 2 - 0.18, -CARD_H / 2 + 0.22, 0.012]}
            fontSize={0.082}
            color="#F08A38"
            anchorX="right"
            anchorY="middle"
            letterSpacing={0.1}
            material-side={THREE.FrontSide}
          >
            {`${items.length} FRAMES`}
          </Text>
        </group>

        {/* BACK FACE: Sleek Darkroom Print Back */}
        <group position={[0, 0, -(CARD_DEPTH / 2 + 0.004)]} rotation={[0, Math.PI, 0]}>
          <mesh>
            <planeGeometry args={[CARD_W - 0.1, CARD_H - 0.1]} />
            <meshStandardMaterial
              color="#141311"
              metalness={0.45}
              roughness={0.55}
              side={THREE.FrontSide}
            />
          </mesh>
          <mesh position={[0, 0, 0.004]}>
            <ringGeometry args={[0.34, 0.355, 48]} />
            <meshStandardMaterial
              color="#F08A38"
              transparent
              opacity={0.5}
              side={THREE.FrontSide}
            />
          </mesh>
          <Text
            position={[0, 0, 0.006]}
            fontSize={0.09}
            color="#8A8276"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.16}
            material-side={THREE.FrontSide}
          >
            BOHLAM
          </Text>
        </group>
      </group>
    </group>
  );
}

function GenreCoverflowStage({ genreGroups, carouselRef, onSelectGenre }) {
  const [anyHovered, setAnyHovered] = useState(false);
  const shadowTex = useSoftShadowTexture();

  // Gentle auto-advance when idle
  useEffect(() => {
    const id = setInterval(() => {
      if (!carouselRef.current.dragging && !anyHovered) {
        carouselRef.current.target = Math.round(carouselRef.current.target) + 1;
      }
    }, 4500);
    return () => clearInterval(id);
  }, [anyHovered, carouselRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const st = carouselRef.current;

    if (!st.dragging) {
      if (Math.abs(st.velocity) > 0.002) {
        st.target += st.velocity;
        st.velocity *= 0.88;
      } else if (st.velocity !== 0) {
        st.velocity = 0;
        st.target = Math.round(st.target);
      }
    }

    st.current = THREE.MathUtils.damp(st.current, st.target, 7.5, dt);
  });

  return (
    <group position={[0, 0.06, -0.35]}>
      {/* Central stage ground shadow */}
      <mesh position={[0, -CARD_H / 2 - 0.36, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.5, 4.2]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>

      {genreGroups.map((group, idx) => (
        <GenreCoverflowCard
          key={group.genre.id}
          genre={group.genre}
          items={group.items}
          index={idx}
          total={genreGroups.length}
          shadowTex={shadowTex}
          onSelectGenre={onSelectGenre}
          setAnyHovered={setAnyHovered}
          carouselRef={carouselRef}
        />
      ))}
    </group>
  );
}

export function PhotoOrbit3D({ genres, photos, onSelectGenre }) {
  const shellRef = useRef(null);
  const [inView, setInView] = useState(false);
  const carouselRef = useRef({
    dragging: false,
    lastX: 0,
    moved: 0,
    current: 0,
    target: 0,
    velocity: 0,
  });

  const genreGroups = useMemo(() => {
    return genres
      .filter((g) => g.id !== 'all')
      .map((genre) => ({
        genre,
        items: photos.filter((p) => p.genre === genre.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [genres, photos]);

  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '150px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={shellRef}
      className="orbit-3d-shell"
      onPointerDown={(e) => {
        carouselRef.current.dragging = true;
        carouselRef.current.lastX = e.clientX;
        carouselRef.current.moved = 0;
        carouselRef.current.velocity = 0;
      }}
      onPointerMove={(e) => {
        if (!carouselRef.current.dragging) return;
        const dx = e.clientX - carouselRef.current.lastX;
        carouselRef.current.lastX = e.clientX;
        carouselRef.current.moved += Math.abs(dx);
        const delta = -dx * 0.0045;
        carouselRef.current.target += delta;
        carouselRef.current.velocity = delta;
      }}
      onPointerUp={() => {
        carouselRef.current.dragging = false;
        if (Math.abs(carouselRef.current.velocity) <= 0.002) {
          carouselRef.current.target = Math.round(carouselRef.current.target);
        }
      }}
      onPointerLeave={() => {
        if (carouselRef.current.dragging) {
          carouselRef.current.dragging = false;
          carouselRef.current.target = Math.round(carouselRef.current.target);
        }
      }}
    >
      <Canvas
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.35]}
        camera={{ position: [0, 0.22, 6.4], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
      >
        {/* Studio lighting rig to accentuate the 3D card edges & bevels */}
        <hemisphereLight args={['#FFF7EC', '#181410', 1.15]} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} color="#FFF4E4" />
        <directionalLight position={[-5, 2, 2]} intensity={1.1} color="#F08A38" />
        <pointLight position={[0, 2.2, 3.2]} intensity={2.4} distance={10} color="#FFD2A6" />

        <Suspense fallback={null}>
          <GenreCoverflowStage
            genreGroups={genreGroups}
            carouselRef={carouselRef}
            onSelectGenre={onSelectGenre}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
