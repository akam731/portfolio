# Portfolio 3D - Style NBA

Un portfolio interactif en 3D inspiré de l'univers NBA avec une allée de salle de sport, des vestiaires et un terrain de basketball. L'expérience est entièrement navigable via des boutons overlay sans OrbitControls.

## 🏀 Concept

Ce portfolio présente votre parcours professionnel et académique à travers une métaphore sportive :
- **Allée centrale** : Hub principal avec vue sur le terrain
- **Vestiaire Équipe A** : Vos expériences professionnelles
- **Vestiaire Équipe B** : Votre formation et compétences
- **Terrain** : Page de contact et présentation finale

## 🚀 Démarrage rapide

```bash
# Installation des dépendances
npm install

# Lancement du serveur de développement
npm run dev

# Build de production
npm run build
```

Le projet sera accessible sur `http://localhost:3000`

## 🛠️ Stack technique

- **Frontend** : React 18 + TypeScript
- **Build** : Vite
- **3D** : Three.js + React Three Fiber + Drei
- **UI** : TailwindCSS + Framer Motion
- **Audio** : Howler.js
- **État** : Zustand
- **Linting** : ESLint + Prettier

## 📁 Structure du projet

```
src/
├── three/                 # Composants 3D
│   ├── HubScene.tsx      # Scène principale (allée)
│   ├── LockerRoom.tsx    # Vestiaires
│   ├── Locker.tsx        # Casiers individuels
│   ├── FloorCourt.tsx    # Terrain de basketball
│   ├── Props.tsx         # Accessoires et objets
│   ├── Materials.ts      # Matériaux et couleurs
│   ├── Lights.tsx        # Éclairage de la scène
│   ├── CameraRig.tsx     # Contrôle de la caméra
│   └── FadeQuad.tsx      # Transitions visuelles
├── ui/                   # Composants UI overlay
│   ├── OverlayButtons.tsx
│   ├── IconButtons.tsx
│   ├── BackButton.tsx
│   └── FocusRing.tsx
├── pages/                # Pages principales
│   ├── Hub.tsx
│   ├── Room.tsx
│   └── Scoreboard.tsx
├── state/                # Gestion d'état
│   └── useAppState.ts
├── audio/                # Système audio
│   └── sounds.ts
└── data/                 # Données de contenu
    └── content.ts
```

## 🎨 Personnalisation

### Modifier les données de contenu

Éditez `src/data/content.ts` pour personnaliser :

```typescript
export const experiences = [
  {
    slug: "mon-projet",
    title: "Mon Projet",
    techs: ["React", "TypeScript", "Three.js"],
    demo: "https://mon-demo.com",
    repo: "https://github.com/mon-repo",
    short: "Description du projet",
    images: ["/images/mon-projet.png"]
  }
]
```

### Changer la palette de couleurs

Modifiez `src/three/Materials.ts` :

```typescript
export const colors = {
  courtHoney: '#D4A574',    // Parquet
  wallCream: '#F5F1E8',     // Murs
  nbaOrange: '#FF6B35',     // Équipe A
  nbaBordeaux: '#8B1538',   // Équipe B
  // ... autres couleurs
}
```

### Ajouter des sons

Placez vos fichiers audio dans `public/audio/` et mettez à jour `src/audio/sounds.ts`.

## 🎮 Navigation

### Contrôles clavier
- **Tab** : Navigation entre les boutons
- **Entrée/Espace** : Activation des boutons
- **Échap** : Retour au hub principal

### Navigation souris
- **Clic** : Activation des boutons et casiers
- **Survol** : Effets visuels et sons

## ♿ Accessibilité

Le projet respecte les standards d'accessibilité :
- Navigation clavier complète
- Labels ARIA pour tous les boutons
- Focus visible sur tous les éléments interactifs
- Contraste de couleurs respecté
- Support des lecteurs d'écran

## 🚀 Déploiement

### Vercel
```bash
npm run build
# Déployez le dossier 'dist' sur Vercel
```

### Netlify
```bash
npm run build
# Déployez le dossier 'dist' sur Netlify
```

### GitHub Pages
```bash
npm run build
# Configurez GitHub Actions pour déployer automatiquement
```

## 🔧 Scripts disponibles

- `npm run dev` : Serveur de développement
- `npm run build` : Build de production
- `npm run preview` : Aperçu du build
- `npm run lint` : Vérification du code

## 📝 TODO pour personnalisation

- [ ] Remplacer les données de démo par vos vraies expériences
- [ ] Ajouter vos vraies images dans `public/images/demo/`
- [ ] Configurer vos vrais liens de contact
- [ ] Personnaliser les sons dans `public/audio/`
- [ ] Ajuster la palette de couleurs selon vos préférences
- [ ] Ajouter vos vrais projets et formations

## 🐛 Dépannage

### Problèmes courants

1. **Erreur de build** : Vérifiez que tous les fichiers audio existent
2. **Problème de performance** : Réduisez la qualité des textures
3. **Erreur de navigation** : Vérifiez la configuration de l'état

### Logs de débogage

Activez les logs dans la console pour diagnostiquer les problèmes :
```typescript
// Dans src/audio/sounds.ts
console.log('Son joué:', soundName)
```

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
- Signaler des bugs
- Proposer des améliorations
- Soumettre des pull requests

## 📞 Support

Pour toute question ou problème :
- Ouvrez une issue sur GitHub
- Contactez-moi via le formulaire du portfolio
- Consultez la documentation Three.js et React Three Fiber

---

**Bon développement ! 🚀**
