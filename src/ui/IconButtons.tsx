import { motion } from 'framer-motion'
import { contactInfo } from '../data/content'
import { playSound } from '../audio/sounds'

export function IconButtons() {
  const handleClick = (url: string) => {
    playSound('tap')
    window.open(url, '_blank', 'noopener')
  }

  const buttons = [
    {
      icon: '📧',
      label: 'Email',
      url: `mailto:${contactInfo.email}`,
      color: 'bg-accent-blue'
    },
    {
      icon: '💼',
      label: 'LinkedIn',
      url: contactInfo.linkedin,
      color: 'bg-blue-600'
    },
    {
      icon: '🐙',
      label: 'GitHub',
      url: contactInfo.github,
      color: 'bg-gray-800'
    },
    {
      icon: '📄',
      label: 'CV',
      url: contactInfo.cv,
      color: 'bg-nba-bordeaux'
    }
  ]

  return (
    <div className="flex gap-6 justify-center">
      {buttons.map((button, index) => (
        <motion.button
          key={button.label}
          className={`w-20 h-20 ${button.color} rounded-full shadow-lg focus:outline-none focus:ring-4 focus:ring-${button.color.split('-')[1]}-500/50`}
          onClick={() => handleClick(button.url)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          aria-label={button.label}
        >
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-3xl">{button.icon}</span>
          </div>
        </motion.button>
      ))}
    </div>
  )
}
