// src/components/World.jsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useState } from "react";
import FloatingPictures from "./FloatingPictures";
import Particles from "./Particles";
import FloatingFrame from "./FloatingFrame";

export default function World() {
  const [selectedTexture, setSelectedTexture] = useState(null);

  return (
    <Canvas camera={{ position: [0, 0, 0], fov: 78 }}>
      <color attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#000000", 30, 180]} />

      {/* Soft ambient + warm pink-purple glow from YOU (the center) */}
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 0, 0]} intensity={0.9} color="#ff99ee" distance={140} decay={2} />
      <pointLight position={[20, 30, 20]} intensity={0.6} color="#cc99ff" />

      <Suspense fallback={null}>
        <Particles count={16000} />
        <FloatingPictures onSelect={setSelectedTexture} />

        {/* Full-screen floating frame when you double-click a memory */}
        {selectedTexture && (
          <FloatingFrame
            texture={selectedTexture}
            onClose={() => setSelectedTexture(null)}
          />
        )}
      </Suspense>

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={4}
        maxDistance={180}
        autoRotate={true}
        autoRotateSpeed={0.05}
        target={[0, 0, 0]}        // always orbit around YOU
        dampingFactor={0.07}
      />
    </Canvas>
  );
}