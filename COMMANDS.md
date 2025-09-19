# Commandes utiles

## Développement

```bash
# Installation des dépendances
npm install

# Lancement du serveur de développement
npm run dev

# Build de production
npm run build

# Aperçu du build
npm run preview

# Linting
npm run lint
```

## Déploiement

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

## Personnalisation

### Remplacer les données
1. Éditez `src/data/content.ts`
2. Modifiez les expériences et formations
3. Ajoutez vos vrais liens et images

### Changer les couleurs
1. Éditez `src/three/Materials.ts`
2. Modifiez la palette de couleurs
3. Ajustez les matériaux 3D

### Ajouter des sons
1. Placez vos fichiers audio dans `public/audio/`
2. Mettez à jour `src/audio/sounds.ts`
3. Testez les sons dans l'application

## Debug

### Problèmes de performance
- Réduisez la qualité des textures
- Diminuez le nombre de polygones
- Optimisez les animations

### Problèmes de navigation
- Vérifiez la configuration de l'état
- Testez les boutons de navigation
- Vérifiez les transitions

### Problèmes audio
- Vérifiez que les fichiers audio existent
- Testez les sons dans la console
- Vérifiez la configuration Howler.js
