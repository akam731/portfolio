import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { materials } from './Materials'

export function Props() {
  const ballRef = useRef<THREE.Mesh>(null)
  const bagRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (ballRef.current) {
      // Animation du ballon
      ballRef.current.rotation.x += 0.01
      ballRef.current.rotation.y += 0.02
      ballRef.current.position.y = 1 + Math.sin(Date.now() * 0.003) * 0.1
    }

    if (bagRef.current) {
      // Légère animation du sac
      bagRef.current.rotation.y = Math.sin(Date.now() * 0.001) * 0.1
    }
  })

  return (
    <group>
      {/* Ballons */}
      <mesh ref={ballRef} position={[3, 1, 5]} castShadow>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshToonMaterial color={materials.ball.color} />
      </mesh>

      <mesh position={[-4, 0.8, 8]} castShadow>
        <sphereGeometry args={[0.6, 12, 12]} />
        <meshToonMaterial color={materials.ball.color} />
      </mesh>

      {/* Sacs de sport */}
      <mesh ref={bagRef} position={[6, 0.5, -8]} castShadow>
        <boxGeometry args={[1, 1, 0.5]} />
        <meshToonMaterial color={materials.teamA.color} />
      </mesh>

      <mesh position={[-7, 0.5, -6]} castShadow>
        <boxGeometry args={[1, 1, 0.5]} />
        <meshToonMaterial color={materials.teamB.color} />
      </mesh>

      {/* Serviettes */}
      <mesh position={[2, 0.1, -10]} rotation={[0, Math.PI / 4, 0]}>
        <planeGeometry args={[2, 1]} />
        <meshToonMaterial color={materials.teamA.color} />
      </mesh>

      <mesh position={[-3, 0.1, -12]} rotation={[0, -Math.PI / 6, 0]}>
        <planeGeometry args={[1.5, 0.8]} />
        <meshToonMaterial color={materials.teamB.color} />
      </mesh>

      {/* Gourdes */}
      <mesh position={[8, 0.3, 2]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.8, 8]} />
        <meshToonMaterial color={materials.accentBlue.color} />
      </mesh>

      <mesh position={[-5, 0.3, 3]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.8, 8]} />
        <meshToonMaterial color={materials.accentGreen.color} />
      </mesh>

      {/* Chaussettes */}
      <mesh position={[1, 0.1, 6]} rotation={[0, Math.PI / 3, 0]}>
        <planeGeometry args={[0.8, 0.4]} />
        <meshToonMaterial color={materials.teamA.color} />
      </mesh>

      <mesh position={[-2, 0.1, 7]} rotation={[0, -Math.PI / 4, 0]}>
        <planeGeometry args={[0.8, 0.4]} />
        <meshToonMaterial color={materials.teamB.color} />
      </mesh>

      {/* Bancs */}
      <mesh position={[0, 0.5, -20]} castShadow>
        <boxGeometry args={[8, 1, 2]} />
        <meshToonMaterial color={materials.wood.color} />
      </mesh>

      <mesh position={[0, 0.5, 20]} castShadow>
        <boxGeometry args={[8, 1, 2]} />
        <meshToonMaterial color={materials.wood.color} />
      </mesh>
    </group>
  )
}
