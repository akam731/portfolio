import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function Lights() {
  const directionalLightRef = useRef<THREE.DirectionalLight>(null)

  useFrame(() => {
    if (directionalLightRef.current) {
      // Légère animation de la lumière directionnelle
      directionalLightRef.current.position.x = Math.sin(Date.now() * 0.0001) * 2
      directionalLightRef.current.position.z = Math.cos(Date.now() * 0.0001) * 2
    }
  })

  return (
    <>
      {/* Lumière ambiante douce */}
      <ambientLight intensity={0.4} color="#F5F1E8" />
      
      {/* Lumière directionnelle principale */}
      <directionalLight
        ref={directionalLightRef}
        position={[5, 10, 5]}
        intensity={0.8}
        color="#FFFFFF"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      
      {/* Lumière de remplissage */}
      <directionalLight
        position={[-5, 5, -5]}
        intensity={0.3}
        color="#FFE4B5"
      />
      
      {/* Lumière d'accentuation */}
      <pointLight
        position={[0, 8, 0]}
        intensity={0.5}
        color="#FF6B35"
        distance={20}
      />
    </>
  )
}
