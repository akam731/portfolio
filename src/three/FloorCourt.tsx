import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { materials } from './Materials'

export function FloorCourt() {
  const floorRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (floorRef.current) {
      // Légère animation du parquet
      floorRef.current.rotation.y = Math.sin(Date.now() * 0.00005) * 0.01
    }
  })

  return (
    <group>
      {/* Parquet principal */}
      <mesh ref={floorRef} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 30]} />
        <meshToonMaterial color={materials.court.color} />
      </mesh>

      {/* Lignes du terrain */}
      <group>
        {/* Ligne centrale */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.2, 30]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>

        {/* Cercle central */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2, 2.2, 32]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>

        {/* Lignes de fond */}
        <mesh position={[0, 0.01, -15]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 0.2]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>

        <mesh position={[0, 0.01, 15]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 0.2]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>

        {/* Lignes latérales */}
        <mesh position={[-10, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.2, 30]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>

        <mesh position={[10, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.2, 30]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>

        {/* Zones de tir stylisées */}
        <mesh position={[0, 0.01, -12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6, 0.2]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>

        <mesh position={[0, 0.01, 12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6, 0.2]} />
          <meshToonMaterial color={materials.lines.color} />
        </mesh>
      </group>
    </group>
  )
}
