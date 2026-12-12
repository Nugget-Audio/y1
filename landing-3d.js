/* =========================================================
   Innioasis Y1 — Interactive 3D Hero Viewer (Three.js + GLB)
   Smoothly transitions from bottom-up view to angled side view
   on scroll, and follows the mouse cursor with damped easing.
   ========================================================= */

import * as THREE from "https://esm.sh/three@0.170.0";
import { GLTFLoader } from "https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "https://esm.sh/three@0.170.0/examples/jsm/environments/RoomEnvironment.js";

const canvas = document.getElementById("y1Canvas");
const heroStage = document.getElementById("heroStage");
const heroHeading = document.getElementById("heroHeading");
const heroCta = document.getElementById("heroCta");
const heroCtaLabel = document.getElementById("heroCtaLabel");
const heroIcons = document.getElementById("heroFloatingIcons");

if (canvas && heroStage) {
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  // Soft studio lighting matching MeUI bright cyan ambiance
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe8b6fb, 0.9);
  rimLight.position.set(-4, 2, -2);
  scene.add(rimLight);

  const fillLight = new THREE.HemisphereLight(0xb6f1fa, 0x303f42, 0.7);
  scene.add(fillLight);

  const pivot = new THREE.Group();
  scene.add(pivot);

  // Orbiting 3D App Icons (Icns/2132.png – 2141.png) with true depth sorting
  // so they naturally weave in front of and behind the 3D Y1 model.
  const iconGroup = new THREE.Group();
  scene.add(iconGroup);

  const iconPaths = [
    "Icns/2132.png",
    "Icns/2133.png",
    "Icns/2134.png",
    "Icns/2135.png",
    "Icns/2136.png",
    "Icns/2137.png",
    "Icns/2138.png",
    "Icns/2139.png",
    "Icns/2140.png",
    "Icns/2141.png",
  ];

  const ICON_SIZE = 0.44;
  const MIN_ICON_DIST = 0.72; // Guarantees icons never touch each other

  const texLoader = new THREE.TextureLoader();
  const orbitingIcons = iconPaths.map((src, i) => {
    const tex = texLoader.load(src);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthTest: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(ICON_SIZE, ICON_SIZE, 1);
    iconGroup.add(sprite);

    const goldenAngle = (i / iconPaths.length) * Math.PI * 2;
    return {
      sprite,
      mat,
      angle: goldenAngle,
      speed: (0.22 + (i % 4) * 0.055) * (i % 2 === 0 ? 1 : -0.82),
      radiusX: 1.45 + (i % 3) * 0.34,
      radiusZ: 1.05 + ((i + 1) % 3) * 0.3,
      baseY: ((i % 5) - 2) * 0.4,
      bobAmp: 0.12 + (i % 3) * 0.03,
      bobSpeed: 0.85 + (i % 4) * 0.22,
      phase: i * 1.13,
      tilt: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.05),
      pos: new THREE.Vector3(),
      targetPos: new THREE.Vector3(),
    };
  });

  // Keyframe poses:
  // Pose A (t=0): Bottom-up dramatic angle (Slide 1)
  // Pose B (t=1): Side / 3/4 hero view (Slide 2)
  const POSE_A = {
    rotX: -0.42, // tilted back, bottom-up view
    rotY: 0.0,
    rotZ: 0.0,
    posY: -0.22,
    scale: 1.04,
  };
  const POSE_B = {
    rotX: -0.06,
    rotY: -0.58, // angled side view
    rotZ: 0.04,
    posY: -0.14,
    scale: 1.0,
  };

  let targetScrollT = 0;
  let currentScrollT = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;
  let modelLoaded = false;

  const loader = new GLTFLoader();
  loader.load(
    "assets/innioasis_y1.glb",
    (gltf) => {
      const model = gltf.scene;
      // Center and normalize model scale to ~2.4 units tall
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const normScale = 2.45 / maxDim;
      model.scale.setScalar(normScale);
      model.position.sub(center.multiplyScalar(normScale));

      pivot.add(model);
      modelLoaded = true;
      canvas.classList.add("is-ready");
    },
    undefined,
    (err) => {
      console.warn("Could not load innioasis_y1.glb:", err);
    }
  );

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function updateScrollProgress() {
    const rect = heroStage.getBoundingClientRect();
    const scrollable = Math.max(1, heroStage.offsetHeight - window.innerHeight);
    const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
    targetScrollT = scrolled / scrollable;

    const isSlide2 = targetScrollT > 0.45;
    heroStage.classList.toggle("is-slide-2", isSlide2);
    if (heroIcons) {
      heroIcons.classList.toggle("is-visible", isSlide2);
    }
    const tr = (key, fallback) => {
      const v = typeof window.t === "function" ? window.t(key) : key;
      return v === key ? fallback : v;
    };
    const title1 = document.getElementById("heroTitle1");
    const title2 = document.getElementById("heroTitle2");
    if (title1) title1.setAttribute("aria-hidden", String(isSlide2));
    if (title2) title2.setAttribute("aria-hidden", String(!isSlide2));
    if (heroCta && heroCtaLabel) {
      if (isSlide2) {
        heroCtaLabel.textContent = tr("hero.start", "Start");
        heroCta.setAttribute("href", "#statement");
        heroCta.dataset.mode = "start";
      } else {
        heroCtaLabel.textContent = tr("hero.scroll", "Scroll");
        heroCta.setAttribute("href", "#hero-slide-2");
        heroCta.dataset.mode = "scroll";
      }
    }
  }

  if (heroCta) {
    heroCta.addEventListener("click", (e) => {
      if (heroCta.dataset.mode === "scroll") {
        e.preventDefault();
        const targetY = heroStage.offsetTop + (heroStage.offsetHeight - window.innerHeight);
        window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
      } else if (heroCta.dataset.mode === "start") {
        const nextSec = document.getElementById("statement");
        if (nextSec) {
          e.preventDefault();
          nextSec.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }
      }
    });
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", resize);

  window.addEventListener(
    "pointermove",
    (e) => {
      if (reducedMotion) return;
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  // Re-sync hero heading when language changes
  window.addEventListener("langchange", updateScrollProgress);

  resize();
  updateScrollProgress();

  const lerp = (a, b, t) => a + (b - a) * t;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const ease = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);

    currentScrollT = lerp(currentScrollT, targetScrollT, ease);
    currentMouseX = lerp(currentMouseX, targetMouseX, ease * 0.85);
    currentMouseY = lerp(currentMouseY, targetMouseY, ease * 0.85);

    if (modelLoaded) {
      const t = currentScrollT;
      const elapsed = clock.elapsedTime;
      const idleFloat = reducedMotion ? 0 : Math.sin(elapsed * 1.6) * 0.045;

      pivot.rotation.x = lerp(POSE_A.rotX, POSE_B.rotX, t) + currentMouseY * 0.22;
      pivot.rotation.y = lerp(POSE_A.rotY, POSE_B.rotY, t) + currentMouseX * 0.36;
      pivot.rotation.z = lerp(POSE_A.rotZ, POSE_B.rotZ, t) - currentMouseX * 0.05;
      pivot.position.y = lerp(POSE_A.posY, POSE_B.posY, t) + idleFloat;
      pivot.scale.setScalar(lerp(POSE_A.scale, POSE_B.scale, t));

      // Orbit app icons in 3D space (uniform size; perspective naturally scales depth)
      const iconReveal = Math.min(1, Math.max(0, (t - 0.25) / 0.5));
      for (const item of orbitingIcons) {
        const theta = item.angle + (reducedMotion ? 0 : elapsed * item.speed);
        const x = Math.cos(theta) * item.radiusX * (0.65 + 0.35 * iconReveal);
        const z = Math.sin(theta) * item.radiusZ;
        const y =
          item.baseY +
          Math.sin(theta) * item.tilt +
          (reducedMotion ? 0 : Math.sin(elapsed * item.bobSpeed + item.phase) * item.bobAmp);

        item.targetPos.set(x + currentMouseX * 0.12, y - currentMouseY * 0.08, z);
      }

      // Enforce minimum 3D separation so icons never touch or overlap each other
      const delta = new THREE.Vector3();
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < orbitingIcons.length; i++) {
          for (let j = i + 1; j < orbitingIcons.length; j++) {
            delta.subVectors(orbitingIcons[j].targetPos, orbitingIcons[i].targetPos);
            const dist = delta.length();
            if (dist < MIN_ICON_DIST) {
              if (dist < 1e-4) {
                delta.set(1, 0.2, 0).normalize();
              } else {
                delta.divideScalar(dist);
              }
              const push = (MIN_ICON_DIST - dist) * 0.52;
              orbitingIcons[i].targetPos.addScaledVector(delta, -push);
              orbitingIcons[j].targetPos.addScaledVector(delta, push);
            }
          }
        }
      }

      const uniformScale = ICON_SIZE * (0.65 + 0.35 * iconReveal);
      for (const item of orbitingIcons) {
        if (item.pos.lengthSq() === 0) {
          item.pos.copy(item.targetPos);
        } else {
          item.pos.lerp(item.targetPos, Math.min(1, dt * 10));
        }
        item.sprite.position.copy(item.pos);
        item.sprite.scale.set(uniformScale, uniformScale, 1);
        item.mat.opacity = iconReveal;
      }
    }

    renderer.render(scene, camera);
  }

  animate();
}
