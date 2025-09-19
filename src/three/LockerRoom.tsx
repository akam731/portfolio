import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { materials } from './Materials'
import { Locker } from './Locker'
import { useAppState } from '../state/useAppState'

interface LockerRoomProps {
  type: 'exp' | 'edu'
  data: any[]
}

export function LockerRoom({ type, data }: LockerRoomProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { openLocker, closeLocker, openLockerId } = useAppState()

  useFrame(() => {
    if (groupRef.current) {
      // Légère animation de la salle
      groupRef.current.rotation.y = Math.sin(Date.now() * 0.0001) * 0.02
    }
  })

  const handleLockerOpen = (id: string) => {
    openLocker(id)
  }

  const handleLockerClose = () => {
    closeLocker()
  }

  // Configuration des casiers en grille
  const lockersPerRow = 3
  const lockerSpacing = 2.5
  const startX = -(lockersPerRow - 1) * lockerSpacing / 2

  return (
    <group ref={groupRef}>
      {/* Murs de la salle */}
      <mesh position={[0, 3, -8]} receiveShadow>
        <boxGeometry args={[20, 6, 0.2]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      <mesh position={[0, 3, 8]} receiveShadow>
        <boxGeometry args={[20, 6, 0.2]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      <mesh position={[-10, 3, 0]} receiveShadow>
        <boxGeometry args={[0.2, 6, 16]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      <mesh position={[10, 3, 0]} receiveShadow>
        <boxGeometry args={[0.2, 6, 16]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      {/* Plafond */}
      <mesh position={[0, 6, 0]} receiveShadow>
        <boxGeometry args={[20, 0.2, 16]} />
        <meshToonMaterial color={materials.wall.color} />
      </mesh>

      {/* Parquet */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshToonMaterial color={materials.court.color} />
      </mesh>

      {/* Casiers */}
      {data.map((item, index) => {
        const row = Math.floor(index / lockersPerRow)
        const col = index % lockersPerRow
        const x = startX + col * lockerSpacing
        const z = -6 + row * 2.5

        return (
          <Locker
            key={item.slug}
            position={[x, 1, z]}
            isOpen={openLockerId === item.slug}
            onOpen={() => handleLockerOpen(item.slug)}
            techs={item.techs || item.skills || []}
            demoUrl={item.demo}
            repoUrl={item.repo}
          />
        )
      })}

      {/* Bancs */}
      <mesh position={[0, 0.5, -7]} castShadow>
        <boxGeometry args={[18, 1, 1]} />
        <meshToonMaterial color={materials.wood.color} />
      </mesh>

      <mesh position={[0, 0.5, 7]} castShadow>
        <boxGeometry args={[18, 1, 1]} />
        <meshToonMaterial color={materials.wood.color} />
      </mesh>

      {/* Douches stylisées */}
      <group position={[8, 1, 0]}>
        <mesh position={[0, 1, 0]} castShadow>
          <boxGeometry args={[2, 2, 1]} />
          <meshToonMaterial color={materials.metal.color} />
        </mesh>
        <mesh position={[0, 2, 0.6]}>
          <cylinderGeometry args={[0.1, 0.1, 0.2, 8]} />
          <meshToonMaterial color={materials.teamA.color} />
        </mesh>
      </group>

      {/* Accessoires au sol */}
      <mesh position={[3, 0.3, 2]} castShadow>
        <boxGeometry args={[1, 0.6, 0.8]} />
        <meshToonMaterial color={type === 'exp' ? materials.teamA.color : materials.teamB.color} />
      </mesh>

      <mesh position={[-4, 0.2, 3]} castShadow>
        <sphereGeometry args={[0.4, 8, 8]} />
        <meshToonMaterial color={type === 'exp' ? materials.teamA.color : materials.teamB.color} />
      </mesh>
    </group>
  )
}
