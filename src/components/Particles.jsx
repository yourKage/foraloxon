import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";

export default function Particles({ count = 12000 }) {
  const { camera } = useThree();
  const ref = useRef();

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 140 + Math.random() * 300;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = (Math.random() - 0.5) * 120;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return pos;
  }, [count]);

  useFrame(() => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array;
    const avoid = window.__imagePositions || [];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3]     += (Math.random() - 0.5) * 0.05;
      pos[i3 + 1] += (Math.random() - 0.5) * 0.05;
      pos[i3 + 2] += (Math.random() - 0.5) * 0.05;

      for (const [ax, ay, az] of avoid) {
        const dx = pos[i3] - ax;
        const dy = pos[i3 + 1] - ay;
        const dz = pos[i3 + 2] - az;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 22) {
          const push = 55 / (dist + 1);
          pos[i3]     += (dx / dist) * push;
          pos[i3 + 1] += (dy / dist) * push;
          pos[i3 + 2] += (dz / dist) * push;
        }
      }

      const d = Math.hypot(pos[i3] - camera.position.x, pos[i3 + 1] - camera.position.y, pos[i3 + 2] - camera.position.z);
      if (d > 350) {
        const angle = Math.random() * Math.PI * 2;
        const r = 160 + Math.random() * 180;
        pos[i3]     = camera.position.x + Math.cos(angle) * r;
        pos[i3 + 1] = camera.position.y + (Math.random() - 0.5) * 100;
        pos[i3 + 2] = camera.position.z + Math.sin(angle) * r;
      }
    }

    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.rotation.y += 0.00015;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.4} color="#ffffff" transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}