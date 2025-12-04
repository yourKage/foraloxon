import { useEffect, useState, useMemo } from "react"
import { useLoader } from "@react-three/fiber"
import { TextureLoader } from "three"
import * as THREE from "three"

export default function PictureCloud() {
  const [imageList, setImageList] = useState([])

  useEffect(() => {
    fetch("/pics/manifest.json")
      .then((res) => res.json())
      .then((data) => setImageList(data.images))
  }, [])

  const textures = useLoader(TextureLoader, imageList)

  const particles = useMemo(() => {
    const temp = []
    for (let i = 0; i < textures.length; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 5 + Math.random() * 4
      const y = (Math.random() - 0.5) * 6

      temp.push({
        texture: textures[i],
        position: [
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius
        ],
        rotation: Math.random() * Math.PI,
        scale: 0.8 + Math.random() * 0.4
      })
    }
    return temp
  }, [textures])

  if (!textures.length) return null

  return (
    <>
      {particles.map((p, i) => (
        <mesh
          key={i}
          position={p.position}
          rotation={[0, p.rotation, 0]}
        >
          <planeGeometry args={[p.scale, p.scale]} />
          <meshBasicMaterial
            map={p.texture}
            transparent={true}
            opacity={1}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  )
}
