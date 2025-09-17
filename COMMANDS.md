# Commandes utiles

## Développement

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev

# Build de production
npm run build

# Prévisualiser le build
npm run preview
```

## Débogage

```bash
# Vérifier les erreurs de linting
npm run lint

# Vérifier les types TypeScript (si configuré)
npm run type-check

# Analyser le bundle
npm run analyze
```

## Tests

```bash
# Lancer les tests
npm test

# Tests en mode watch
npm run test:watch

# Couverture de code
npm run test:coverage
```

## Déploiement

```bash
# Build pour production
npm run build

# Déployer sur Vercel
vercel --prod

# Déployer sur Netlify
netlify deploy --prod --dir=dist
```

## Maintenance

```bash
# Mettre à jour les dépendances
npm update

# Vérifier les vulnérabilités
npm audit

# Corriger les vulnérabilités
npm audit fix

# Nettoyer le cache
npm cache clean --force
```

## Développement avancé

```bash
# Mode debug avec logs détaillés
DEBUG=true npm run dev

# Build avec analyse de bundle
ANALYZE=true npm run build

# Tests avec coverage
COVERAGE=true npm test
```
