// src/components/FloatingFrame.jsx
// FINAL: MOBILE-SAFE VERSION WITH SWIPE-DOWN CLOSE + AUTO SCALE

import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function FloatingFrame({ texture, onClose }) {
  const { camera, raycaster, gl } = useThree();
  const groupRef = useRef();
  const scale = useRef(0.01);

  // Detect mobile
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  // Original aspect ratio
  const img = texture?.image;
  const aspect = img ? img.width / img.height : 1.5;

  // Desktop max sizes
  let maxWidth = 18;
  let maxHeight = 11;

  // Mobile reduced sizes
  if (isMobile) {
    maxWidth = 10;
    maxHeight = 7;
  }

  let width = maxWidth;
  let height = maxWidth / aspect;

  if (height > maxHeight) {
    height = maxHeight;
    width = maxHeight * aspect;
  }

  // --- CLICK OUTSIDE TO CLOSE ---
  useEffect(() => {
    const handleClick = () => {
      const hits = raycaster.intersectObject(groupRef.current, true);
      if (hits.length === 0) onClose();
    };
    gl.domElement.addEventListener("click", handleClick);

    return () => gl.domElement.removeEventListener("click", handleClick);
  }, [gl, raycaster, onClose]);

  // --- SWIPE DOWN TO CLOSE (MOBILE) ---
  useEffect(() => {
    if (!isMobile) return;

    let startY = 0;
    let endY = 0;

    const start = (e) => {
      startY = e.touches[0].clientY;
    };

    const end = (e) => {
      endY = e.changedTouches[0].clientY;
      if (endY - startY > 80) onClose(); // Swipe down
    };

    gl.domElement.addEventListener("touchstart", start);
    gl.domElement.addEventListener("touchend", end);

    return () => {
      gl.domElement.removeEventListener("touchstart", start);
      gl.domElement.removeEventListener("touchend", end);
    };
  }, [isMobile, onClose, gl]);

  // --- POSITION + SCALE ANIMATION ---
  useFrame(() => {
    if (!groupRef.current) return;

    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);

    const distance = isMobile ? 6 : 9; // closer on mobile but still safe
    const target = camera.position.clone().add(dir.multiplyScalar(distance));

    if (isMobile) target.y -= 0.7; // lower the frame on mobile

    groupRef.current.position.lerp(target, 0.15);
    groupRef.current.lookAt(camera.position);

    scale.current = THREE.MathUtils.lerp(scale.current, 1, 0.15);
    groupRef.current.scale.setScalar(scale.current);
  });

  if (!texture) return null;

  return (
    <group ref={groupRef} scale={0.01}>
      {/* Backing */}
      <mesh>
        <planeGeometry args={[width + 1.5, height + 1.5]} />
        <meshStandardMaterial color="#000000" transparent opacity={0.92} />
      </mesh>

      {/* Photo */}
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} toneMapped={false} />
      </mesh>

      {/* Border glow */}
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[width + 0.3, height + 0.3]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
      </mesh>
    </group>
  );
}
