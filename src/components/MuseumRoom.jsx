// src/components/MuseumRoom.jsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Particles from "./Particles";
import LightCursor from "./LightCursor";
import FootstepAudio from "./FootstepAudio";
import WhisperMessage from "./WhisperMessage";

export default function MuseumRoom({ onExhibitClick }) {
  return (
    <div className="canvas-full">
      <Canvas camera={{ fov: 70, position: [0, 2, 8] }}>
        
        {/* Infinite star-like particles */}
        <Particles count={8000} />

        {/* Soft ambient light */}
        <ambientLight intensity={0.2} />

        {/* Let her move anywhere freely */}
        <OrbitControls 
          enableZoom={true} 
          enablePan={true} 
          enableRotate={true}
        />
      </Canvas>

      {/* UI overlays */}
      <LightCursor />
      <FootstepAudio />
      <WhisperMessage />
    </div>
  );
}
