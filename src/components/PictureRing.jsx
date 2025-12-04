// src/components/PictureRing.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { TextureLoader } from "three";
import * as THREE from "three";

/**
 * PictureRing (Sphere)
 * Props:
 *  - radius (number) default 30
 *  - countLimit (number) max pictures to load
 *  - onOpen(texture, url) callback when user clicks a picture
 */
export default function PictureRing({ radius = 30, countLimit = 60, onOpen }) {
  const { camera } = useThree();
  const groupRef = useRef();
  const [urls, setUrls] = useState([]);

  // fallback image (from this session's uploaded screenshot) so scene isn't empty if manifest missing
  const FALLBACK = "/mnt/data/f3007318-7626-4c7d-b3f4-cf3e68764da1.png";

  useEffect(() => {
    let cancelled = false;
    async function loadManifest() {
      try {
        const res = await fetch("/pics/manifest.json");
        if (!res.ok) throw new Error("no manifest");
        const json = await res.json();
        const imgs = (Array.isArray(json.images) ? json.images : json).slice(0, countLimit);
        if (!cancelled && imgs.length) {
          setUrls(imgs);
          return;
        }
      } catch (e) {
        // fallback: try probing img1..imgN
        const probe = [];
        for (let i = 1; i <= Math.min(60, countLimit); i++) {
          probe.push(`/pics/img${i}.jpg`);
          probe.push(`/pics/img${i}.png`);
        }
        // keep only existing ones (HEAD requests)
        const found = [];
        for (let p of probe) {
          try {
            const r = await fetch(p, { method: "HEAD" });
            if (r.ok) {
              found.push(p);
              if (found.length >= countLimit) break;
            }
          } catch {}
        }
        if (!cancelled && found.length) {
          setUrls(found);
          return;
        }
      }
      // last resort fallback single image
      if (!cancelled) setUrls([FALLBACK]);
    }
    loadManifest();
    return () => { cancelled = true; };
  }, [countLimit]);

  // load textures (TextureLoader accepts array of urls)
  const textures = useLoader(TextureLoader, urls.length ? urls : [FALLBACK]);

  // compute spherical placements
  const items = useMemo(() => {
    return textures.map((tex, i) => {
      // Fibonacci sphere sampling for even distribution
      const N = textures.length;
      const idx = i;
      const phi = Math.acos(1 - 2 * (idx + 0.5) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (idx + 0.5);
      const r = radius + (Math.random() - 0.5) * Math.max(2, radius * 0.12); // small radial jitter
      const x = Math.sin(phi) * Math.cos(theta) * r;
      const y = Math.sin(phi) * Math.sin(theta) * r * 0.9; // compress vertically slightly
      const z = Math.cos(phi) * r;
      const scale = 4 + Math.random() * 6; // adjust visual size
      return { texture: tex, pos: [x, y, z], scale, url: urls[i] || FALLBACK };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textures, radius, urls.length]);

  // publish positions to global so Particles can read avoidPositions
  useEffect(() => {
    function publish() {
      if (!groupRef.current) {
        window.__floatingImagePositions = [];
        return;
      }
      const published = [];
      groupRef.current.children.forEach((child) => {
        const wp = new THREE.Vector3();
        child.getWorldPosition(wp);
        published.push([wp.x, wp.y, wp.z]);
      });
      window.__floatingImagePositions = published;
    }
    // publish initially and on interval (positions animate slightly in useFrame)
    publish();
    const id = setInterval(publish, 300);
    return () => clearInterval(id);
  }, [items]);

  // small hover/pulse state per item (visual scale handled in shader or material if needed)
  const handleClick = (ev, item) => {
    ev.stopPropagation();
    if (typeof onOpen === "function") onOpen(item);
  };

  // animate slight bobbing + billboard toward camera in useFrame via three.js (we'll set lookAt each frame)
  useEffect(() => {
    let mounted = true;
    // simple animation loop using requestAnimationFrame to make small bobbing (alternatively use useFrame inside a component)
    function tick() {
      if (!mounted || !groupRef.current) return;
      const t = performance.now() * 0.0006;
      groupRef.current.children.forEach((child, i) => {
        child.position.y += Math.sin(t + i) * 0.0008; // tiny float
        // billboard: make plane face camera
        child.lookAt(camera.position);
      });
      requestAnimationFrame(tick);
    }
    tick();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  return (
    <group ref={groupRef}>
      {items.map((it, i) => (
        <group key={i} position={it.pos}>
          {/* Glow sprite behind the image */}
          <sprite scale={[it.scale * 1.6, it.scale * 1.6, 1]} position={[0, 0, -0.05]}>
            <spriteMaterial
              attach="material"
              color={0xffccdd}
              transparent={true}
              opacity={0.28}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>

          {/* Image plane - double sided */}
          <mesh onClick={(e) => handleClick(e, { texture: it.texture, url: it.url })}>
            <planeGeometry args={[it.scale * (16 / 9), it.scale]} />
            <meshStandardMaterial map={it.texture} transparent={true} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
