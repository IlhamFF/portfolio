# 3D Model Drop-In Slot (Optional)

By default, Bohlam Studio v3 renders a **procedural physically-based 3D Cinema Camera Lens + Glowing Tungsten Bohlam + Aperture Blades** directly in Three.js — no external downloads needed!

If you want to replace or augment the centerpiece with your own custom 3D model:
1. Export your 3D model as `.glb` (Draco-compressed recommended, < 5 MB).
2. Place it here as `public/models/hero.glb`.
3. In `src/three/HeroSculpture.jsx`, set `USE_CUSTOM_GLB = true` (or pass `customModelUrl="/models/hero.glb"`).
