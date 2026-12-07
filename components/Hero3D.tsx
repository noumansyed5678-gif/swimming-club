"use client";

import { useEffect, useRef } from "react";

type ThreeNS = typeof import("three");
type Scene = { attach(el: HTMLElement): void; detach(): void };

// Built once per page load and re-attached when the home page is revisited
let cached: Promise<Scene | null> | null = null;

function can3D() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (c && (c.saveData || /2g/.test(c.effectiveType || ""))) return false;
  try { const cv = document.createElement("canvas"); return !!(cv.getContext("webgl2") || cv.getContext("webgl")); } catch { return false; }
}

function build(THREE: ThreeNS): Scene {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: devicePixelRatio < 2, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  // Modern three.js uses physical light units, so intensities are scaled by π
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c7b0, 0.62 * Math.PI));
  const sun = new THREE.DirectionalLight(0xfff1dc, 0.8 * Math.PI);
  sun.position.set(3, 7, 2);
  scene.add(sun);

  const W = 9, D = 5;
  const world = new THREE.Group();
  scene.add(world);

  // Mosaic pool floor with a medallion
  const cv = document.createElement("canvas"); cv.width = 720; cv.height = 400;
  const g = cv.getContext("2d")!;
  const blues = ["#1b8fbf", "#27a2cf", "#168ab3", "#34b1d8", "#1f97c4", "#2c9fcc"];
  for (let y = 0; y < 400; y += 16) for (let x = 0; x < 720; x += 16) { g.fillStyle = blues[(Math.random() * blues.length) | 0]; g.fillRect(x + 1, y + 1, 14, 14); }
  g.save(); g.translate(360, 200); g.scale(1.45, 1);
  g.fillStyle = "#e9dccb"; g.beginPath(); g.arc(0, 0, 128, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#0f5f86"; g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#9a4a37";
  for (let i = 0; i < 8; i++) {
    g.save(); g.rotate((i * Math.PI) / 4); g.beginPath(); g.ellipse(0, -62, 18, 44, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e9dccb"; g.beginPath(); g.arc(0, -100, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = "#9a4a37"; g.restore();
  }
  g.fillStyle = "#7fd6e6"; g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.fill(); g.restore();
  g.strokeStyle = "#e9dccb"; g.lineWidth = 10; g.strokeRect(8, 8, 704, 384);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.7; world.add(floor);

  // Pool walls
  const wallM = new THREE.MeshStandardMaterial({ color: 0x2a9dc4, roughness: 0.6 });
  ([[W, 0.7, 0, -D / 2, 0], [W, 0.7, 0, D / 2, Math.PI], [D, 0.7, -W / 2, 0, Math.PI / 2], [D, 0.7, W / 2, 0, -Math.PI / 2]] as const).forEach(([w, h, x, z, r]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, -0.35, z); m.rotation.y = r; world.add(m);
  });

  // Marble deck with a hole for the pool
  const deck = new THREE.Shape();
  deck.moveTo(-20, -14); deck.lineTo(20, -14); deck.lineTo(20, 14); deck.lineTo(-20, 14); deck.lineTo(-20, -14);
  const hole = new THREE.Path();
  hole.moveTo(-W / 2, -D / 2); hole.lineTo(-W / 2, D / 2); hole.lineTo(W / 2, D / 2); hole.lineTo(W / 2, -D / 2); hole.lineTo(-W / 2, -D / 2);
  deck.holes.push(hole);
  const deckM = new THREE.Mesh(new THREE.ShapeGeometry(deck), new THREE.MeshStandardMaterial({ color: 0xf1e6d6, roughness: 0.5 }));
  deckM.rotation.x = -Math.PI / 2; deckM.position.y = 0.02; world.add(deckM);

  // Terracotta coping
  const copM = new THREE.MeshStandardMaterial({ color: 0xa4513f, roughness: 0.45 });
  ([[W + 0.3, 0.15, 0, -D / 2 - 0.07], [W + 0.3, 0.15, 0, D / 2 + 0.07], [0.15, D, -W / 2 - 0.07, 0], [0.15, D, W / 2 + 0.07, 0]] as const).forEach(([w, d, x, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), copM); m.position.set(x, 0.05, z); world.add(m);
  });

  // Water surface: gently animated low-poly plane
  const wGeo = new THREE.PlaneGeometry(W, D, 40, 22);
  const water = new THREE.Mesh(wGeo, new THREE.MeshStandardMaterial({ color: 0x45c6e0, transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0.25 }));
  water.rotation.x = -Math.PI / 2; water.position.y = -0.05; world.add(water);
  const base = (wGeo.attributes.position.array as Float32Array).slice();

  // Lane ropes (instanced beads)
  const beadsPer = 44;
  const ropes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.4 }), beadsPer * 2);
  const cols = [new THREE.Color(0xd9473a), new THREE.Color(0xffffff), new THREE.Color(0x1565c0)];
  const dummy = new THREE.Object3D();
  for (let r = 0; r < 2; r++) for (let i = 0; i < beadsPer; i++) ropes.setColorAt(r * beadsPer + i, cols[Math.floor(i / 4) % 3]);
  world.add(ropes);

  // Swim rings, a swim cap and a noodle
  const ringGeo = new THREE.TorusGeometry(0.42, 0.15, 14, 36);
  const rings = ([[0xf26b3a, -2.6, 1.2], [0xffffff, 2.4, -1.3], [0xf4c24a, 1.1, 1.5]] as const).map(([c, x, z], i) => {
    const grp = new THREE.Group();
    const m = new THREE.Mesh(ringGeo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 })); m.rotation.x = Math.PI / 2; grp.add(m);
    if (c === 0xffffff) {
      for (let k = 0; k < 4; k++) {
        const s = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.155, 8, 8, Math.PI / 8), new THREE.MeshStandardMaterial({ color: 0xd9473a }));
        s.rotation.set(Math.PI / 2, 0, (k * Math.PI) / 2); grp.add(s);
      }
    }
    grp.position.set(x, 0.05, z); grp.userData.p = i * 1.7; world.add(grp); return grp;
  });
  const cap = new THREE.Group();
  cap.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 })));
  const gog = new THREE.MeshStandardMaterial({ color: 0xff5fa2, roughness: 0.3 });
  [-0.12, 0.12].forEach((x) => { const l = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 20), gog); l.position.set(x, 0.12, 0.31); l.rotation.x = -0.35; cap.add(l); });
  cap.position.set(-0.6, 0, -1.4); cap.rotation.y = 0.6; world.add(cap);
  const noodle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 16), new THREE.MeshStandardMaterial({ color: 0x8bd450, roughness: 0.4 }));
  noodle.rotation.set(0, 0, Math.PI / 2); noodle.position.set(-0.3, 0.04, 0.5); world.add(noodle);

  let tx = 0, ty = 0, frame = 0;
  addEventListener("pointermove", (e) => { tx = (e.clientX / innerWidth - 0.5) * 0.12; ty = (e.clientY / innerHeight - 0.5) * 0.06; }, { passive: true });

  function draw(t: number) {
    const p = wGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < p.length; i += 3) { const x = base[i], y = base[i + 1]; p[i + 2] = Math.sin(x * 1.4 + t * 1.4) * 0.05 + Math.cos(y * 2.0 + t * 1.1) * 0.04; }
    wGeo.attributes.position.needsUpdate = true;
    if ((frame++ & 1) === 0) wGeo.computeVertexNormals();
    for (let r = 0; r < 2; r++) {
      const z = r ? 0.85 : -0.85;
      for (let i = 0; i < beadsPer; i++) {
        const x = -W / 2 + 0.1 + (i * (W - 0.2)) / (beadsPer - 1);
        dummy.position.set(x, Math.sin(x * 1.4 + t * 1.4) * 0.04, z); dummy.updateMatrix(); ropes.setMatrixAt(r * beadsPer + i, dummy.matrix);
      }
    }
    ropes.instanceMatrix.needsUpdate = true;
    rings.forEach((g) => { g.position.y = 0.04 + Math.sin(t * 1.3 + g.userData.p) * 0.05; g.rotation.z = Math.sin(t * 0.9 + g.userData.p) * 0.12; g.rotation.y += 0.002; });
    cap.position.y = Math.sin(t * 1.2) * 0.04 - 0.02; cap.rotation.z = Math.sin(t * 1.1) * 0.1;
    noodle.position.y = 0.04 + Math.sin(t * 1.5 + 1) * 0.04;
    world.rotation.y += (tx - world.rotation.y) * 0.05; world.rotation.x += (ty - world.rotation.x) * 0.05;
    renderer.render(scene, camera);
  }

  let running = false, visible = !document.hidden, onScreen = true, host: HTMLElement | null = null;
  const t0 = performance.now();
  function loop() {
    if (!running) return;
    draw((performance.now() - t0) / 1000);
    requestAnimationFrame(loop);
  }
  function update() {
    const want = !reduce && visible && onScreen && !!host;
    if (want && !running) { running = true; requestAnimationFrame(loop); }
    if (!want) running = false;
  }
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; update(); });
  const io = new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; update(); });
  const ro = new ResizeObserver(() => resize());
  function resize() {
    if (!host) return;
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const dist = camera.aspect < 1 ? 13 : camera.aspect < 1.5 ? 10.5 : 8.6;
    camera.position.set(0, dist * 0.78, dist * 0.55); camera.lookAt(0, -0.6, 0.1); camera.updateProjectionMatrix();
    if (reduce || !running) draw(1.2);
  }

  return {
    attach(el) {
      host = el; el.appendChild(renderer.domElement);
      io.disconnect(); ro.disconnect(); io.observe(el); ro.observe(el);
      resize();
      requestAnimationFrame(() => el.classList.add("ready"));
      update();
    },
    detach() {
      io.disconnect(); ro.disconnect();
      host?.classList.remove("ready");
      renderer.domElement.remove();
      host = null; update();
    },
  };
}

export default function Hero3D() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let scene: Scene | null = null, cancelled = false;
    const start = async () => {
      if (!can3D()) return;
      cached ??= import("three").then(build).catch(() => null);
      scene = await cached;
      if (!cancelled && scene && ref.current) scene.attach(ref.current);
    };
    // Wait until the page is idle so text and season cards paint first
    const ric = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200));
    const id = ric(start, { timeout: 1500 });
    return () => {
      cancelled = true;
      (window.cancelIdleCallback ?? clearTimeout)(id as number);
      scene?.detach();
    };
  }, []);

  return <div id="hero3d" ref={ref} aria-hidden="true" />;
}
