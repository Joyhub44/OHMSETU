"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/**
 * Real-time 3D model of an axial carbon-film resistor. Drag to rotate, scroll/pinch to zoom.
 * Band colours update live from the colour-code calculator.
 */
export default function Resistor3D({ bands, cutaway = false }: { bands: string[]; cutaway?: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const bandMats = useRef<THREE.MeshStandardMaterial[]>([]);
  const shellRef = useRef<THREE.Mesh | null>(null);
  const renderRef = useRef<() => void>(() => {});

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 7);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x22d3ee, 0.8);
    rim.position.set(-5, -2, -4);
    scene.add(rim);

    const group = new THREE.Group();
    group.rotation.z = Math.PI / 2;
    scene.add(group);

    // Ceramic core (visible in cut-away)
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.6, 48), new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.9 }));
    group.add(core);
    // Carbon film helix hint
    const helixPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 400; i++) {
      const t = i / 400;
      const a = t * Math.PI * 2 * 9;
      helixPts.push(new THREE.Vector3(0.43 * Math.cos(a), -1.1 + 2.2 * t, 0.43 * Math.sin(a)));
    }
    const helix = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 600, 0.035, 6, false),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 }),
    );
    group.add(helix);

    // Lacquered body shell
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 2.4, 48),
      new THREE.MeshStandardMaterial({ color: 0xd8c29a, roughness: 0.55, transparent: true, opacity: 1 }),
    );
    shellRef.current = shell;
    group.add(shell);
    // End caps (bulbous)
    for (const y of [-1.2, 1.2]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 16), new THREE.MeshStandardMaterial({ color: 0xd8c29a, roughness: 0.55 }));
      cap.scale.set(1, 0.55, 1);
      cap.position.y = y;
      group.add(cap);
    }
    // Leads
    const leadMat = new THREE.MeshStandardMaterial({ color: 0xc0c6cf, metalness: 0.9, roughness: 0.25 });
    for (const y of [-2.6, 2.6]) {
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 12), leadMat);
      lead.position.y = y;
      group.add(lead);
    }
    // Bands
    bandMats.current = [];
    const positions = [-0.85, -0.45, -0.05, 0.85];
    positions.forEach((y) => {
      const mat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.4 });
      bandMats.current.push(mat);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.515, 0.515, 0.18, 48), mat);
      band.position.y = y;
      group.add(band);
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 12;

    let frame = 0;
    let idle = 0;
    const render = () => {
      renderer.render(scene, camera);
    };
    renderRef.current = render;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls.addEventListener("start", () => (idle = -1));
    controls.addEventListener("end", () => (idle = 0));
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!reduceMotion && idle >= 0) {
        idle++;
        if (idle > 120) group.rotation.y += 0.004;
      }
      controls.update();
      render();
    };
    loop();

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        }
      });
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const colors: Record<string, number> = {
      Black: 0x111111, Brown: 0x7b3f00, Red: 0xd7261e, Orange: 0xf07f13, Yellow: 0xf5d90a, Green: 0x1f9d3a,
      Blue: 0x1e56d7, Violet: 0x7d3cc8, Grey: 0x8a8a8a, White: 0xf5f5f5, Gold: 0xc9a227, Silver: 0xc0c0c0,
    };
    bandMats.current.forEach((m, i) => {
      const name = bands[i];
      m.color.setHex(colors[name] ?? 0x000000);
      m.metalness = name === "Gold" || name === "Silver" ? 0.8 : 0;
    });
    if (shellRef.current) {
      const mat = shellRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = cutaway ? 0.18 : 1;
    }
    renderRef.current();
  }, [bands, cutaway]);

  return <div ref={mountRef} className="h-64 w-full cursor-grab active:cursor-grabbing sm:h-72" aria-label="Interactive 3D resistor model. Drag to rotate." role="img" />;
}
