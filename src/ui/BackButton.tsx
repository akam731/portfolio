import { motion } from 'framer-motion'
import { useAppState } from '../state/useAppState'
import { playSound } from '../audio/sounds'

export function BackButton() {
  const { goToHub } = useAppState()

  const handleClick = () => {
    playSound('tap')
    goToHub()
  }

  return (
    <motion.button
      className="fixed bottom-8 left-8 w-16 h-16 bg-gray-600 rounded-full shadow-lg focus:outline-none focus:ring-4 focus:ring-gray-600/50 z-20"
      onClick={handleClick}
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
  )
}
