// src/components/FloatingPictures.jsx
// FINAL: PERFECT SPHERE DISTRIBUTION + MOBILE CAMERA FIX

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { TextureLoader } from "three";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";

export default function FloatingPictures({ onSelect }) {
  const { camera, gl, raycaster, mouse } = useThree();
  const groupRef = useRef();
  const [urls, setUrls] = useState([]);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  // -------------------------------------------------------------
  // AUTO-CORRECT CAMERA ORIENTATION ON MOBILE
  // -------------------------------------------------------------
  useEffect(() => {
    if (!camera) return;

    // Camera starts slightly above the sphere center
    camera.position.set(0, isMobile ? 5 : 10, isMobile ? 18 : 28);

    // Look directly at the sphere center
    camera.lookAt(0, 0, 0);
  }, [camera, isMobile]);

  // Load images
  useEffect(() => {
    let canceled = false;

    async function load() {
      try {
        const res = await fetch("/pics/manifest.json?t=" + Date.now());
        if (res.ok) {
          const data = await res.json();
          const list = (Array.isArray(data) ? data : data.images || []).map(
            (f) => `/pics/${f}`
          );
          if (!canceled && list.length) {
            setUrls(list);
            return;
          }
        }
      } catch {}

      const found = [];
      for (let i = 1; i <= 200; i++) {
        for (const ext of [".jpg", ".jpeg", ".png"]) {
          const url = `/pics/${i}${ext}`;
          try {
            if ((await fetch(url, { method: "HEAD" })).ok) found.push(url);
          } catch {}
        }
        if (found.length >= 120) break;
      }

      if (!canceled)
        setUrls(
          found.length
            ? found
            : [
                "https://images.unsplash.com/photo-1518709268832-4b73f640c1b8?w=1200",
              ]
        );
    }
    load();
    return () => {
      canceled = true;
    };
  }, []);

  const textures = useLoader(TextureLoader, urls);

  const sphereCenter = new THREE.Vector3(0, 0, 0);
  const tempVec = new THREE.Vector3();

// HELIX WITH SAFE SPACING (NO OVERLAP)
  const pictures = useMemo(() => {
    const radius = isMobile ? 30 : 40;     // give them room
    const height = isMobile ? 30 : 40;     // taller spiral so they never collide

    const spacing = height / textures.length;

    return textures.map((tex, i) => {
      const t = i / textures.length;
      const angle = i * 0.6;               // slower rotation = less collision

      const x = Math.cos(angle) * radius;
      const y = (i - textures.length / 2) * spacing;
      const z = Math.sin(angle) * radius;

      const aspect = tex.image ? tex.image.width / tex.image.height : 1.5;
      const scale = isMobile ? 3 : 4;

      return {
        texture: tex,
        position: [x, y, z],
        scale,
        aspect
      };
    });
  }, [textures, isMobile]);


  // SAVE POSITIONS
  useEffect(() => {
    const saved = localStorage.getItem("memorySpherePositions");
    if (saved && groupRef.current) {
      const positions = JSON.parse(saved);
      groupRef.current.children.forEach((child, i) => {
        if (positions[i]) child.position.fromArray(positions[i]);
      });
    }
  }, [textures]);

  // ANIMATION LOOP
  useFrame(() => {
    if (!groupRef.current) return;

    groupRef.current.children.forEach((child, i) => {
      child.getWorldPosition(tempVec);
      child.lookAt(sphereCenter);

      // breathing animation
      const t = performance.now() * 0.0007 + i;
      child.position.y += Math.sin(t) * 0.04;

      // hover glow
      if (hovered.current === child) {
        child.scale.lerp(new THREE.Vector3(1.18, 1.18, 1.18), 0.2);
        child.children[0].material.emissive = new THREE.Color(0x4488ff);
        child.children[0].material.emissiveIntensity = 0.3;
      } else {
        child.scale.lerp(new THREE.Vector3(1, 1, 1), 0.2);
        child.children[0].material.emissiveIntensity = 0;
      }
    });
  });

  // HOVER, DRAG, ROTATE, SELECT
  const isDragging = useRef(null);
  const isRotating = useRef(null);
  const dragPlane = useRef(new THREE.Plane());
  const dragPoint = useRef(new THREE.Vector3());
  const lastMouse = useRef({ x: 0, y: 0 });
  const hovered = useRef(null);
  const lastActivity = useRef(Date.now());

  useEffect(() => {
    const whoosh = new Audio("/sounds/whoosh.mp3");
    whoosh.volume = 0.3;

    const down = (e) => {
      lastActivity.current = Date.now();

      const hits = raycaster.intersectObjects(
        groupRef.current.children.flatMap((g) => g.children),
        true
      );
      if (!hits[0]) return;

      const hitGroup = hits[0].object.parent;

      if (e.button === 2 || e.buttons === 2) {
        isRotating.current = hitGroup;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      } else {
        isDragging.current = hitGroup;
        whoosh.currentTime = 0;
        whoosh.play();

        const camDir = new THREE.Vector3();
        camera.getWorldDirection(camDir);
        dragPlane.current.setFromNormalAndCoplanarPoint(camDir, hits[0].point);
      }
    };

    const move = (e) => {
      if (isDragging.current) {
        raycaster.setFromCamera(mouse, camera);
        raycaster.ray.intersectPlane(dragPlane.current, dragPoint.current);
        if (dragPoint.current)
          isDragging.current.position.copy(dragPoint.current);
      }

      if (isRotating.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;

        isRotating.current.rotation.y += dx * 0.015;
        isRotating.current.rotation.x += dy * 0.015;

        lastMouse.current = { x: e.clientX, y: e.clientY };
      }
    };

    const up = () => {
      isDragging.current = null;
      isRotating.current = null;
    };

    const hover = (e) => (hovered.current = e.object.parent);
    const unhover = () => (hovered.current = null);

    const doubleClick = (e) => {
      const hits = raycaster.intersectObjects(
        groupRef.current.children.flatMap((g) => g.children),
        true
      );
      if (hits[0]?.object.material?.map)
        onSelect(hits[0].object.material.map);
    };

    gl.domElement.addEventListener("pointerdown", down);
    gl.domElement.addEventListener("pointermove", move);
    gl.domElement.addEventListener("pointerup", up);
    gl.domElement.addEventListener("pointerover", hover);
    gl.domElement.addEventListener("pointerout", unhover);
    gl.domElement.addEventListener("dblclick", doubleClick);
    gl.domElement.addEventListener("contextmenu", (e) => e.preventDefault());

    return () => {
      gl.domElement.removeEventListener("pointerdown", down);
      gl.domElement.removeEventListener("pointermove", move);
      gl.domElement.removeEventListener("pointerup", up);
      gl.domElement.removeEventListener("pointerover", hover);
      gl.domElement.removeEventListener("pointerout", unhover);
      gl.domElement.removeEventListener("dblclick", doubleClick);
      gl.domElement.removeEventListener("contextmenu", (e) => e.preventDefault());
    };
  }, [camera, gl, raycaster, mouse, onSelect]);

  return (
    <group ref={groupRef}>
      {pictures.map((pic, i) => (
        <group key={i} position={pic.position}>
          <mesh>
            <planeGeometry args={[pic.scale * 1.9 * pic.aspect, pic.scale * 1.9]} />
            <meshStandardMaterial
              map={pic.texture}
              side={THREE.DoubleSide}
              emissive={0x000000}
              emissiveIntensity={0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
