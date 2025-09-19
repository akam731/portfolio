import { Canvas } from '@react-three/fiber'
import { LockerRoom } from '../three/LockerRoom'
import { Lights } from '../three/Lights'
import { CameraRig } from '../three/CameraRig'
import { FadeQuad } from '../three/FadeQuad'
import { OverlayButtons } from '../ui/OverlayButtons'
import { useAppState } from '../state/useAppState'
import { experiences, formations } from '../data/content'

export function Room() {
  const { roomType, fadeOpacity, isTransitioning } = useAppState()
  
  const data = roomType === 'exp' ? experiences : formations
  const roomColor = roomType === 'exp' ? 'from-nba-orange/20' : 'from-nba-bordeaux/20'

  return (
    <div className={`w-full h-screen bg-gradient-to-b ${roomColor} to-wall-cream`}>
      <Canvas
        shadows
        camera={{ position: [0, 6, 8], fov: 35 }}
        gl={{ antialias: true, alpha: false }}
      >
        <Lights />
        <LockerRoom type={roomType!} data={data} />
        <CameraRig />
        <FadeQuad opacity={fadeOpacity} />
      </Canvas>
      
      <OverlayButtons />
      
      {/* Titre de la salle */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
        <h1 className="text-4xl font-bold text-white drop-shadow-lg">
          {roomType === 'exp' ? 'Équipe A - Expérience' : 'Équipe B - Formation'}
        </h1>
      </div>
      
      {/* Indicateur de transition */}
      {isTransitioning && (
        <div className="fixed inset-0 bg-white/50 flex items-center justify-center z-50">
          <div className="text-2xl font-bold text-gray-800">Chargement...</div>
        </div>
      )}
    </div>
  )
}
