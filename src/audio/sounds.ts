import { Howl } from 'howler'

// Configuration des sons
const soundConfig = {
  tap: {
    src: ['/audio/tap.mp3'],
    volume: 0.3,
    rate: 1.2
  },
  hover: {
    src: ['/audio/hover.mp3'],
    volume: 0.2,
    rate: 1.5
  },
  whoosh: {
    src: ['/audio/whoosh.mp3'],
    volume: 0.4,
    rate: 1.0
  },
  door: {
    src: ['/audio/door.mp3'],
    volume: 0.5,
    rate: 1.0
  }
}

// Création des instances de sons
const sounds = {
  tap: new Howl(soundConfig.tap),
  hover: new Howl(soundConfig.hover),
  whoosh: new Howl(soundConfig.whoosh),
  door: new Howl(soundConfig.door)
}

// Fonction pour jouer un son
export const playSound = (soundName: keyof typeof sounds) => {
  try {
    sounds[soundName].play()
  } catch (error) {
    console.warn(`Impossible de jouer le son ${soundName}:`, error)
  }
}

// Fonction pour jouer un son de hover
export const playHoverSound = () => {
  playSound('hover')
}

// Fonction pour jouer un son de clic
export const playClickSound = () => {
  playSound('tap')
}

// Fonction pour jouer un son de transition
export const playTransitionSound = () => {
  playSound('whoosh')
}

// Fonction pour jouer un son de porte
export const playDoorSound = () => {
  playSound('door')
}
