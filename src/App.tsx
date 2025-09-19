import { useEffect } from 'react'
import { useAppState } from './state/useAppState'
import { Hub } from './pages/Hub'
import { Room } from './pages/Room'
import { Scoreboard } from './pages/Scoreboard'

function App() {
  const { view, setTransitioning, setFadeOpacity } = useAppState()

  // Gestion des transitions
  useEffect(() => {
    setTransitioning(true)
    setFadeOpacity(1)
    
    const timer = setTimeout(() => {
      setFadeOpacity(0)
      setTransitioning(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [view, setTransitioning, setFadeOpacity])

  // Rendu conditionnel des pages
  const renderPage = () => {
    switch (view) {
      case 'hub':
        return <Hub />
      case 'room':
        return <Room />
      case 'locker':
        return <Room />
      case 'scoreboard':
        return <Scoreboard />
      default:
        return <Hub />
    }
  }

  return (
    <div className="w-full h-screen overflow-hidden">
      {renderPage()}
    </div>
  )
}

export default App
