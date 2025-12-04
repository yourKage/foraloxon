import { useEffect, useState, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";
import * as THREE from "three";
import Particles from "./Particles";

export default function Scene() {
  const [imageList, setImageList] = useState([]);

  // Load image list from manifest
  useEffect(() => {
    fetch("/pics/manifest.json")
      .then((res) => res.json())
      .then((json) => setImageList(json.images));
  }, []);

  // Load textures
  const textures = useLoader(TextureLoader, imageList);

  const pictures = useMemo(() => {
    return textures.map((texture) => ({
      texture,
      position: [
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25,
      ],
      scale: 1 + Math.random() * 0.8,
    }));
  }, [textures]);

  return (
    <>
      {/* NEW PARTICLE SYSTEM */}
      <Particles
        count={4000}
        avoidPositions={pictures.map((p) => p.position)}
        avoidRadius={3}
      />

      {/* FLOATING IMAGES */}
      {pictures.map((pic, i) => (
        <mesh key={i} position={pic.position}>
          <planeGeometry args={[pic.scale, pic.scale]} />
          <meshBasicMaterial
            map={pic.texture}
            transparent
            opacity={1}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
}
