import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useAppState } from '../state/useAppState'

export function CameraRig() {
  const { camera } = useThree()
  const { view, roomType, lockerId } = useAppState()
  const cameraRef = useRef<THREE.Camera>(camera)

  // Positions de caméra pour chaque vue
  const cameraPositions = {
    hub: { position: [0, 8, 12], lookAt: [0, 0, 0] },
    room: { position: [0, 6, 8], lookAt: [0, 0, 0] },
    locker: { position: [0, 4, 3], lookAt: [0, 0, 0] },
    scoreboard: { position: [0, 5, 5], lookAt: [0, 0, 0] }
  }

  useFrame(() => {
    if (!cameraRef.current) return

    const targetPosition = cameraPositions[view] || cameraPositions.hub
    const currentPosition = cameraRef.current.position
    const currentLookAt = new THREE.Vector3()

    // Animation fluide de la position
    currentPosition.lerp(
      new THREE.Vector3(...targetPosition.position),
      0.05
    )

    // Animation fluide du regard
    cameraRef.current.lookAt(
      THREE.MathUtils.lerp(currentLookAt.x, targetPosition.lookAt[0], 0.05),
      THREE.MathUtils.lerp(currentLookAt.y, targetPosition.lookAt[1], 0.05),
      THREE.MathUtils.lerp(currentLookAt.z, targetPosition.lookAt[2], 0.05)
    )
  })

  useEffect(() => {
    if (cameraRef.current) {
      // Configuration de base de la caméra
      cameraRef.current.fov = 35
      cameraRef.current.near = 0.1
      cameraRef.current.far = 1000
      cameraRef.current.updateProjectionMatrix()
    }
  }, [])

  return null
}
