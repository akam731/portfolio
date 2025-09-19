import { motion } from 'framer-motion'
import { useAppState } from '../state/useAppState'
import { playSound } from '../audio/sounds'

export function OverlayButtons() {
  const { view, goToRoom, goToScoreboard, goToHub } = useAppState()

  const handleClick = (action: () => void) => {
    playSound('tap')
    action()
  }

  if (view === 'hub') {
    return (
      <div className="fixed inset-0 pointer-events-none z-10">
        {/* Bouton Équipe A (Expérience) */}
        <motion.button
          className="absolute left-8 top-1/2 -translate-y-1/2 w-16 h-16 bg-nba-orange rounded-full shadow-lg pointer-events-auto focus:outline-none focus:ring-4 focus:ring-nba-orange/50"
          onClick={() => handleClick(() => goToRoom('exp'))}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Aller au vestiaire Équipe A (Expérience)"
        >
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-nba-orange font-bold text-lg">A</span>
            </div>
          </div>
        </motion.button>

        {/* Bouton Équipe B (Formation) */}
        <motion.button
          className="absolute right-8 top-1/2 -translate-y-1/2 w-16 h-16 bg-nba-bordeaux rounded-full shadow-lg pointer-events-auto focus:outline-none focus:ring-4 focus:ring-nba-bordeaux/50"
          onClick={() => handleClick(() => goToRoom('edu'))}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Aller au vestiaire Équipe B (Formation)"
        >
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-nba-bordeaux font-bold text-lg">B</span>
            </div>
          </div>
        </motion.button>

        {/* Bouton Terrain/Scoreboard */}
        <motion.button
          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-20 h-20 bg-accent-green rounded-full shadow-lg pointer-events-auto focus:outline-none focus:ring-4 focus:ring-accent-green/50"
          onClick={() => handleClick(() => goToScoreboard())}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Aller au terrain/scoreboard"
        >
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-accent-green font-bold text-xl">🏀</span>
            </div>
          </div>
        </motion.button>
      </div>
    )
  }

  if (view === 'room' || view === 'locker') {
    return (
      <div className="fixed inset-0 pointer-events-none z-10">
        {/* Bouton Retour */}
        <motion.button
          className="absolute bottom-8 left-8 w-16 h-16 bg-gray-600 rounded-full shadow-lg pointer-events-auto focus:outline-none focus:ring-4 focus:ring-gray-600/50"
          onClick={() => handleClick(() => goToHub())}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Retour au hub principal"
        >
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-gray-600 font-bold text-lg">←</span>
            </div>
          </div>
        </motion.button>
      </div>
    )
  }

  return null
}
