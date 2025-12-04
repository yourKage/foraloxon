// src/components/MuseumWorld.jsx
import { useRef, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import Particles from "./Particles";
import FloatingImages from "./FloatingImages";
import LightCursor from "./LightCursor";
import FootstepAudio from "./FootstepAudio";
import WhisperMessage from "./WhisperMessage";
import { Suspense, useState } from "react";

/**
 * MuseumWorld: wrapper for infinite particles and floating images
 *
 * Use like:
 *  <CanvasWrapper />
 *
 * It attempts to discover images in /pics and place them.
 */
export default function MuseumWorld({ imagePaths }) {
  // keep a small piece of state for image positions so we can pass to particles
  const imagePositionsRef = useRef([]);

  // callback passed to FloatingImages to update positions (we'll add a tiny mechanism - see below)
  const handleImagePositionsUpdate = (positions) => {
    imagePositionsRef.current = positions;
  };

  // We can't directly get positions from child easily without refs; we'll implement a small polling approach:
  // FloatingImages writes positions into window.__floatingImagePositions for compatibility with Particles.
  // (This is simpler than passing refs across Canvas scopes.)
  // Particles will try to read window.__floatingImagePositions each frame via a prop getter.
  // Note: this is small and safe for our in-browser app.

  return (
    <div className="fixed inset-0 w-screen h-screen">
      <Canvas className="w-full h-full" camera={{ fov: 60, position: [0, 2, 40] }}>
        <ambientLight intensity={0.25} />
        <pointLight position={[10, 20, 10]} intensity={0.8} />
        <Suspense fallback={null}>
          {/* Particles reads positions every frame by accessing the global list we maintain below */}
          <ParticlesWrapper />
          <FloatingImagesWrapper onPositionsChange={handleImagePositionsUpdate} paths={imagePaths} />
        </Suspense>
      </Canvas>

      {/* overlays */}
      <LightCursor />
      <FootstepAudio />
      <WhisperMessage />
    </div>
  );
}

/* ParticlesWrapper reads positions from window.__floatingImagePositions (if available) */
function ParticlesWrapper() {
  // simple getter that returns an array of [x,y,z]
  const getAvoidPositions = () => {
    const arr = window.__floatingImagePositions || [];
    return arr;
  };

  // We pass avoidPositions as a prop; but it will be re-read inside Particles via useFrame
  // To keep Particles functional, we re-render it with a key so it picks up new positions when they change.
  return <ParticlesWithAvoid getPositions={getAvoidPositions} />;
}

/* lightweight wrapper that reads positions at render and passes to Particles */
function ParticlesWithAvoid({ getPositions }) {
  // read positions now (will update once per render)
  const positions = getPositions();
  // Memoize to avoid re-alloc each frame
  const avoidPositions = useMemo(() => positions.slice(0, 50), [JSON.stringify(positions)]);
  return <Particles count={4000} avoidPositions={avoidPositions} avoidRadius={6} />;
}

/* FloatingImagesWrapper writes its computed positions to window.__floatingImagePositions so Particles can find them */
function FloatingImagesWrapper({ onPositionsChange, paths }) {
  const ref = useRef();
  const [_, setTick] = useState(0);

  // we mount FloatingImages and then create a small effect to read positions out of the group children
  useEffectMount();

  return (
    <FloatingImages
      paths={paths}
      count={16}
      radiusRange={[20, 80]}
      onClick={(url) => {
        // dispatch a global "exhibitWhisper" event and optionally do other things
        window.dispatchEvent(new Event("exhibitWhisper"));
        console.log("Clicked image:", url);
      }}
      ref={ref}
    />
  );

  function useEffectMount() {
    // poll positions every 300ms and write to window.__floatingImagePositions
    let mounted = true;
    const id = setInterval(() => {
      const group = document; // we cannot read r3f group directly here; FloatingImages writes to window on mount for simplicity
      const positions = window.__floatingImagePositions || [];
      if (mounted && typeof onPositionsChange === "function") onPositionsChange(positions);
      if (mounted) setTick(t => t + 1);
    }, 350);
    // cleanup
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }
}
