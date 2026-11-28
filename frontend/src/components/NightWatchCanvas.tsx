"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function NightWatchCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0b, 0.032);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.set(0, 0, 10);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // --- Ambient / Key Lighting ---
    const ambientLight = new THREE.AmbientLight(0x222226, 1.2);
    scene.add(ambientLight);

    const moonLight = new THREE.PointLight(0xe0231c, 2.5, 30);
    moonLight.position.set(5.5, 3.8, 2);
    scene.add(moonLight);

    // --- 1. Glowing Vermilion Moon / Radar Orb (Upper Right) ---
    const moonGroup = new THREE.Group();
    moonGroup.position.set(5.2, 3.2, -1);

    // Moon Core Sphere
    const moonGeo = new THREE.SphereGeometry(1.35, 32, 32);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xe0231c,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonGroup.add(moonMesh);

    // Soft Inner Aura Glow
    const auraGeo = new THREE.SphereGeometry(1.65, 32, 32);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xff3b30,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    moonGroup.add(auraMesh);

    // Concentric Radar Rings
    const ring1Geo = new THREE.RingGeometry(1.9, 1.94, 64);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xe0231c,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.12;
    ring1.rotation.y = Math.PI * 0.18;
    moonGroup.add(ring1);

    const ring2Geo = new THREE.RingGeometry(2.35, 2.38, 64);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xff5533,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.15;
    ring2.rotation.y = -Math.PI * 0.12;
    moonGroup.add(ring2);

    // Expanding Radar Pulse Wave Ring
    const pulseGeo = new THREE.RingGeometry(1.4, 1.44, 64);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xff3b30,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
    moonGroup.add(pulseRing);

    scene.add(moonGroup);

    // --- 2. Dark Layered Mist / Horizon Terrain Silhouettes (Bottom) ---
    const terrainGroup = new THREE.Group();

    // Helper to generate organic horizon silhouette curve
    const createSilhouette = (
      points: [number, number][],
      color: number,
      opacity: number,
      zPos: number
    ) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        shape.lineTo(points[i][0], points[i][1]);
      }
      shape.lineTo(points[points.length - 1][0], -8);
      shape.lineTo(points[0][0], -8);
      shape.closePath();

      const geom = new THREE.ShapeGeometry(shape);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.z = zPos;
      return mesh;
    };

    // Deep Back Mountain Ridge
    const ridgeBack = createSilhouette(
      [
        [-18, -2.8],
        [-12, -1.9],
        [-6, -2.4],
        [0, -1.6],
        [6, -2.2],
        [12, -1.5],
        [18, -2.6],
      ],
      0x121217,
      0.65,
      -5
    );
    terrainGroup.add(ridgeBack);

    // Mid Horizon Ridge
    const ridgeMid = createSilhouette(
      [
        [-18, -3.4],
        [-10, -2.5],
        [-3, -3.2],
        [3, -2.4],
        [9, -3.0],
        [18, -2.8],
      ],
      0x0e0e12,
      0.85,
      -3
    );
    terrainGroup.add(ridgeMid);

    // Foreground Base Silhouette (merges seamlessly into #0A0A0B page background)
    const ridgeFront = createSilhouette(
      [
        [-18, -3.8],
        [-8, -3.4],
        [0, -3.7],
        [8, -3.3],
        [18, -3.9],
      ],
      0x0a0a0b,
      1.0,
      -1
    );
    terrainGroup.add(ridgeFront);

    scene.add(terrainGroup);

    // --- 3. Slow Drifting Crimson Ember Particles ---
    const particleCount = 550;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    const particleSwapp = new Float32Array(particleCount);

    const vermilionRGB = new THREE.Color(0xe0231c);
    const emberRGB = new THREE.Color(0xff603e);
    const ashRGB = new THREE.Color(0x71717a);

    for (let i = 0; i < particleCount; i++) {
      // Spread across viewport
      positions[i * 3 + 0] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1;

      // Color distribution: mostly vermilion/ember with occasional ash sparks
      const rand = Math.random();
      const chosenColor =
        rand < 0.65 ? vermilionRGB : rand < 0.88 ? emberRGB : ashRGB;
      colors[i * 3 + 0] = chosenColor.r;
      colors[i * 3 + 1] = chosenColor.g;
      colors[i * 3 + 2] = chosenColor.b;

      particleSpeeds[i] = 0.006 + Math.random() * 0.012;
      particleSwapp[i] = Math.random() * Math.PI * 2;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    // Circle texture for soft round particles
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.4, "rgba(255, 255, 255, 0.7)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
    }
    const particleTexture = new THREE.CanvasTexture(canvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      map: particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- 4. Interactive Mouse Parallax (Smooth Lerp) ---
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onPointerMove = (e: MouseEvent) => {
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      targetX = (e.clientX - halfW) / halfW;
      targetY = (e.clientY - halfH) / halfH;
    };

    window.addEventListener("mousemove", onPointerMove, { passive: true });

    // --- 5. Resize Handler ---
    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);

      // Adjust moon position on narrower mobile screens
      if (width < 768) {
        moonGroup.position.set(2.8, 4.0, -2);
        moonGroup.scale.set(0.72, 0.72, 0.72);
      } else {
        moonGroup.position.set(5.2, 3.2, -1);
        moonGroup.scale.set(1, 1, 1);
      }
    };

    window.addEventListener("resize", onResize);
    onResize();

    // --- 6. Render Animation Loop ---
    let animationFrameId: number;
    let pulseScale = 1.0;
    let pulseOpacity = 0.45;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth camera parallax
      currentX += (targetX - currentX) * 0.04;
      currentY += (targetY - currentY) * 0.04;
      camera.position.x = currentX * 0.85;
      camera.position.y = -currentY * 0.55;
      camera.lookAt(0, 0, -2);

      // Rings subtle rotation & breathing
      ring1.rotation.z += 0.003;
      ring2.rotation.z -= 0.002;
      auraMesh.scale.setScalar(1 + Math.sin(elapsed * 1.5) * 0.04);

      // Radar pulse expansion
      pulseScale += 0.016;
      pulseOpacity -= 0.006;
      if (pulseScale > 2.8 || pulseOpacity <= 0) {
        pulseScale = 1.0;
        pulseOpacity = 0.45;
      }
      pulseRing.scale.setScalar(pulseScale);
      pulseMat.opacity = pulseOpacity;

      // Particle physics: upward drift and gentle sine wave sway
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        // Y upward drift
        posArray[i * 3 + 1] += particleSpeeds[i];

        // X subtle sway
        posArray[i * 3 + 0] +=
          Math.sin(elapsed * 0.8 + particleSwapp[i]) * 0.0035;

        // Wrap around when rising past horizon
        if (posArray[i * 3 + 1] > 7.5) {
          posArray[i * 3 + 1] = -5.5;
          posArray[i * 3 + 0] = (Math.random() - 0.5) * 26;
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // --- Cleanup ---
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("resize", onResize);

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }

      // Dispose Three.js objects
      moonGeo.dispose();
      moonMat.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    />
  );
}
