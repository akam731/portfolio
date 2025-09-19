import * as THREE from 'three'

// Palette de couleurs NBA style
export const colors = {
  courtHoney: '#D4A574',
  wallCream: '#F5F1E8',
  nbaOrange: '#FF6B35',
  nbaBordeaux: '#8B1538',
  accentBlue: '#4A90E2',
  accentGreen: '#7ED321',
  white: '#FFFFFF',
  black: '#000000',
  gray: '#CCCCCC',
  darkGray: '#666666'
}

// Matériaux toon pour le style low-poly
export const materials = {
  // Matériau parquet
  court: new THREE.MeshToonMaterial({
    color: colors.courtHoney,
    transparent: false
  }),

  // Matériau murs
  wall: new THREE.MeshToonMaterial({
    color: colors.wallCream,
    transparent: false
  }),

  // Matériau équipe A (orange)
  teamA: new THREE.MeshToonMaterial({
    color: colors.nbaOrange,
    transparent: false
  }),

  // Matériau équipe B (bordeaux)
  teamB: new THREE.MeshToonMaterial({
    color: colors.nbaBordeaux,
    transparent: false
  }),

  // Matériau métal (casiers)
  metal: new THREE.MeshToonMaterial({
    color: colors.gray,
    transparent: false
  }),

  // Matériau bois (bancs)
  wood: new THREE.MeshToonMaterial({
    color: '#8B4513',
    transparent: false
  }),

  // Matériau ballon
  ball: new THREE.MeshToonMaterial({
    color: colors.nbaOrange,
    transparent: false
  }),

  // Matériau lignes terrain
  lines: new THREE.MeshToonMaterial({
    color: colors.white,
    transparent: false
  }),

  // Matériau transparent pour les portes
  door: new THREE.MeshToonMaterial({
    color: colors.wallCream,
    transparent: true,
    opacity: 0.8
  }),

  // Matériau stickers
  sticker: new THREE.MeshToonMaterial({
    color: colors.accentBlue,
    transparent: false
  }),

  // Matériau accent bleu
  accentBlue: new THREE.MeshToonMaterial({
    color: colors.accentBlue,
    transparent: false
  }),

  // Matériau accent vert
  accentGreen: new THREE.MeshToonMaterial({
    color: colors.accentGreen,
    transparent: false
  })
}

// Fonction pour créer un matériau avec une couleur personnalisée
export const createToonMaterial = (color: string) => {
  return new THREE.MeshToonMaterial({
    color: color,
    transparent: false
  })
}
