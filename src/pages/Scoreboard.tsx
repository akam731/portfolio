import { motion } from 'framer-motion'
import { IconButtons } from '../ui/IconButtons'
import { BackButton } from '../ui/BackButton'
import { FocusRing } from '../ui/FocusRing'

export function Scoreboard() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Formulaire soumis (simulation)')
  }

  return (
    <div className="w-full h-screen bg-gradient-to-b from-wall-cream to-court-honey flex items-center justify-center">
      <motion.div
        className="bg-white/90 backdrop-blur-sm rounded-3xl p-12 shadow-2xl max-w-4xl w-full mx-4"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Titre principal */}
        <motion.h1
          className="text-6xl font-bold text-center mb-8 bg-gradient-to-r from-nba-orange to-nba-bordeaux bg-clip-text text-transparent"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Portfolio 3D
        </motion.h1>

        {/* Sous-titre */}
        <motion.p
          className="text-xl text-center text-gray-600 mb-12"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Développeur Full-Stack & 3D
        </motion.p>

        {/* Boutons de contact */}
        <motion.div
          className="mb-12"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-semibold text-center mb-8 text-gray-800">
            Me contacter
          </h2>
          <IconButtons />
        </motion.div>

        {/* Formulaire de contact */}
        <motion.form
          onSubmit={handleSubmit}
          className="space-y-6"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Laissez-moi un message
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FocusRing>
              <input
                type="text"
                placeholder="👤 Votre nom"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-nba-orange focus:outline-none transition-colors"
                aria-label="Votre nom"
              />
            </FocusRing>
            
            <FocusRing>
              <input
                type="email"
                placeholder="📧 Votre email"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-nba-orange focus:outline-none transition-colors"
                aria-label="Votre email"
              />
            </FocusRing>
          </div>
          
          <FocusRing>
            <textarea
              placeholder="💬 Votre message"
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-nba-orange focus:outline-none transition-colors resize-none"
              aria-label="Votre message"
            />
          </FocusRing>
          
          <motion.button
            type="submit"
            className="w-full bg-gradient-to-r from-nba-orange to-nba-bordeaux text-white font-semibold py-4 rounded-xl hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-nba-orange/50"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Envoyer le message
          </motion.button>
        </motion.form>

        {/* Informations supplémentaires */}
        <motion.div
          className="mt-12 text-center text-gray-600"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-lg">
            Développeur passionné par les technologies web et la 3D
          </p>
          <p className="text-sm mt-2">
            React • TypeScript • Three.js • Node.js • Python
          </p>
        </motion.div>
      </motion.div>

      <BackButton />
    </div>
  )
}
