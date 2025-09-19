import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { materials, createToonMaterial } from './Materials'

interface LockerProps {
  position: [number, number, number]
  isOpen: boolean
  onOpen: () => void
  techs: string[]
  demoUrl?: string
  repoUrl?: string
}

export function Locker({ position, isOpen, onOpen, techs, demoUrl, repoUrl }: LockerProps) {
  const groupRef = useRef<THREE.Group>(null)
  const doorRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useFrame(() => {
    if (groupRef.current) {
      // Animation d'ouverture de la porte
      if (isOpen && doorRef.current) {
        doorRef.current.rotation.y = THREE.MathUtils.lerp(
          doorRef.current.rotation.y,
          -Math.PI / 2,
          0.1
        )
      } else if (doorRef.current) {
        doorRef.current.rotation.y = THREE.MathUtils.lerp(
          doorRef.current.rotation.y,
          0,
          0.1
        )
      }

      // Animation de hover
      if (hovered) {
        groupRef.current.scale.setScalar(1.05)
      } else {
        groupRef.current.scale.setScalar(1)
      }
    }
  })

  const handleClick = () => {
    onOpen()
  }

  return (
    <group ref={groupRef} position={position}>
      {/* Corps du casier */}
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[1.8, 2, 0.8]} />
        <meshToonMaterial color={materials.metal.color} />
      </mesh>

      {/* Porte du casier */}
      <mesh
        ref={doorRef}
        position={[0.9, 1, 0]}
        rotation={[0, 0, 0]}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <boxGeometry args={[0.05, 1.8, 0.7]} />
        <meshToonMaterial color={materials.door.color} transparent opacity={materials.door.opacity} />
      </mesh>

      {/* Poignée */}
      <mesh position={[0.95, 1, 0.2]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.1, 8]} />
        <meshToonMaterial color={materials.teamA.color} />
      </mesh>

      {/* Intérieur du casier (visible quand ouvert) */}
      {isOpen && (
        <group>
          {/* Stickers techno */}
          {techs.map((tech, index) => (
            <mesh
              key={tech}
              position={[0.5, 1.5 - index * 0.3, 0.1]}
              rotation={[0, 0, 0]}
            >
              <planeGeometry args={[0.3, 0.2]} />
              <meshToonMaterial color="#4A90E2" />
            </mesh>
          ))}

          {/* Boutons Demo et Repo */}
          {demoUrl && (
            <mesh
              position={[0.3, 0.5, 0.1]}
              onClick={() => window.open(demoUrl, '_blank', 'noopener')}
            >
              <circleGeometry args={[0.1, 8]} />
              <meshToonMaterial color="#FF6B35" />
            </mesh>
          )}

          {repoUrl && (
            <mesh
              position={[0.6, 0.5, 0.1]}
              onClick={() => window.open(repoUrl, '_blank', 'noopener')}
            >
              <circleGeometry args={[0.1, 8]} />
              <meshToonMaterial color="#8B1538" />
            </mesh>
          )}

          {/* Fiche centrale */}
          <mesh position={[0.45, 1, 0.05]}>
            <planeGeometry args={[0.6, 0.8]} />
            <meshToonMaterial color="#F5F1E8" />
          </mesh>
        </group>
      )}
    </group>
  )
}
