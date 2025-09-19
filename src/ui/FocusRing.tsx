import { motion } from 'framer-motion'

interface FocusRingProps {
  children: React.ReactNode
  className?: string
}

export function FocusRing({ children, className = '' }: FocusRingProps) {
  return (
    <motion.div
      className={`focus-within:ring-4 focus-within:ring-blue-500/50 focus-within:outline-none ${className}`}
      whileFocus={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  )
}
