import { Canvas } from '@react-three/fiber'
import { HubScene } from '../three/HubScene'
import { Lights } from '../three/Lights'
import { CameraRig } from '../three/CameraRig'
import { FadeQuad } from '../three/FadeQuad'
import { OverlayButtons } from '../ui/OverlayButtons'
import { useAppState } from '../state/useAppState'

export function Hub() {
  const { fadeOpacity, isTransitioning } = useAppState()

  return (
    <div className="w-full h-screen bg-gradient-to-b from-wall-cream to-court-honey">
      <Canvas
        shadows
        camera={{ position: [0, 8, 12], fov: 35 }}
        gl={{ antialias: true, alpha: false }}
      >
        <Lights />
        <HubScene />
        <CameraRig />
        <FadeQuad opacity={fadeOpacity} />
      </Canvas>
      
      <OverlayButtons />
      
      {/* Indicateur de transition */}
      {isTransitioning && (
        <div className="fixed inset-0 bg-white/50 flex items-center justify-center z-50">
          <div className="text-2xl font-bold text-gray-800">Chargement...</div>
        </div>
      )}
    </div>
  )
}
