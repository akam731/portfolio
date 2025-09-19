import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { materials } from './Materials'
import { FloorCourt } from './FloorCourt'
import { Props } from './Props'

export function HubScene() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    if (groupRef.current) {
      // Légère animation de la scène
      groupRef.current.rotation.y = Math.sin(Date.now() * 0.00005) * 0.01
    }
  })

  return (
    <group ref={groupRef}>
      {/* Parquet et terrain */}
      <FloorCourt />

      {/* Murs de l'allée */}
      <mesh position={[0, 4, -15]} receiveShadow>
        <boxGeometry args={[20, 8, 0.2]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      <mesh position={[0, 4, 15]} receiveShadow>
        <boxGeometry args={[20, 8, 0.2]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      <mesh position={[-10, 4, 0]} receiveShadow>
        <boxGeometry args={[0.2, 8, 30]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      <mesh position={[10, 4, 0]} receiveShadow>
        <boxGeometry args={[0.2, 8, 30]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      {/* Plafond */}
      <mesh position={[0, 8, 0]} receiveShadow>
        <boxGeometry args={[20, 0.2, 30]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      {/* Porte vestiaire Équipe A (gauche) */}
      <group position={[-9.5, 2, -8]}>
        <mesh position={[0, 2, 0]} castShadow>
          <boxGeometry args={[1, 4, 0.1]} />
          <meshToonMaterial color={materials.teamA.color} />
        </mesh>
        <mesh position={[0.6, 2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.2, 8]} />
          <meshToonMaterial color={materials.metal.color} />
        </mesh>
      </group>

      {/* Porte vestiaire Équipe B (droite) */}
      <group position={[9.5, 2, -8]}>
        <mesh position={[0, 2, 0]} castShadow>
          <boxGeometry args={[1, 4, 0.1]} />
          <meshToonMaterial color={materials.teamB.color} />
        </mesh>
        <mesh position={[0.6, 2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.2, 8]} />
          <meshToonMaterial color={materials.metal.color} />
        </mesh>
      </group>

      {/* Affiches abstraites */}
      <mesh position={[-8, 3, -14]}>
        <planeGeometry args={[3, 2]} />
        <meshToonMaterial color={materials.teamA.color} />
      </mesh>

      <mesh position={[8, 3, -14]}>
        <planeGeometry args={[3, 2]} />
        <meshToonMaterial color={materials.teamB.color} />
      </mesh>

      <mesh position={[-8, 3, 14]}>
        <planeGeometry args={[3, 2]} />
        <meshToonMaterial color={materials.accentBlue.color} />
      </mesh>

      <mesh position={[8, 3, 14]}>
        <planeGeometry args={[3, 2]} />
        <meshToonMaterial color={materials.accentGreen.color} />
      </mesh>

      {/* Props et accessoires */}
      <Props />

      {/* Casiers décoratifs */}
      <group position={[-6, 1, -12]}>
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={i} position={[i * 1.5, 1, 0]} castShadow>
            <boxGeometry args={[1, 2, 0.5]} />
            <meshToonMaterial color={materials.metal.color} />
          </mesh>
        ))}
      </group>

      <group position={[6, 1, -12]}>
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={i} position={[i * 1.5, 1, 0]} castShadow>
            <boxGeometry args={[1, 2, 0.5]} />
            <meshToonMaterial color={materials.metal.color} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
