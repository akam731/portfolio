# Portfolio 3D Low-Poly

Un portfolio interactif 3D sublime créé avec Three.js, présentant vos projets, expériences et formations dans un univers cosmique low-poly.

## ✨ Fonctionnalités

- **🌌 Univers 3D interactif** : Galaxie avec 3 systèmes solaires (Projets, Entreprises, Écoles)
- **🎨 Design low-poly** : Style minimaliste avec matériaux mats et couleurs douces
- **⭐ Champ d'étoiles animé** : Particules performantes avec effets de scintillement
- **🚀 Navigation fluide** : Transitions de caméra avec easing personnalisé
- **📱 Responsive** : Optimisé pour mobile et desktop
- **♿ Accessible** : Navigation clavier et support des lecteurs d'écran
- **📧 Formulaire de contact** : Intégré avec EmailJS et Formspree
- **⚡ Performances** : Mode "effets réduits" pour les appareils moins puissants

## 🚀 Installation

### Prérequis

- Node.js 16+ 
- npm ou yarn

### Installation rapide

```bash
# Cloner le projet
git clone <votre-repo>
cd three-portfolio

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev

# Ouvrir http://localhost:3000
```

### Scripts disponibles

```bash
npm run dev      # Serveur de développement
npm run build    # Build de production
npm run preview  # Prévisualisation du build
```

## 📁 Structure du projet

```
three-portfolio/
├── index.html              # Page principale
├── package.json            # Dépendances et scripts
├── vite.config.js          # Configuration Vite
├── data/
│   └── portfolio.json      # Données du portfolio
├── src/
│   ├── main.js            # Point d'entrée principal
│   ├── scene.js           # Configuration Three.js
│   ├── galaxy.js          # Systèmes solaires et planètes
│   ├── starfield.js       # Champ d'étoiles animé
│   ├── navigation.js      # Transitions de caméra
│   ├── ui.js             # Interface utilisateur
│   ├── data.js           # Gestion des données
│   ├── accessibility.js  # Accessibilité et navigation clavier
│   └── settings.js       # Configuration et constantes
└── assets/
    ├── textures/         # Textures des planètes
    └── icons/           # Icônes SVG
```

## 🎨 Personnalisation

### Modifier les données du portfolio

Éditez le fichier `data/portfolio.json` pour personnaliser vos projets :

```json
{
  "systems": [
    {
      "id": "projects",
      "name": "Projets",
      "color": "#5aa9ff",
      "planets": [
        {
          "id": "mon-projet",
          "label": "Mon Projet",
          "radius": 0.5,
          "orbit": 6.0,
          "tech": ["React", "Node.js", "MongoDB"],
          "role": "Full-stack",
          "date": "2024",
          "desc": "Description de votre projet...",
          "links": {
            "github": "https://github.com/username/projet",
            "demo": "https://demo.com"
          }
        }
      ]
    }
  ]
}
```

### Configuration des couleurs

Modifiez `src/settings.js` pour personnaliser la palette :

```javascript
COLORS: {
  BACKGROUND: {
    PRIMARY: '#0b1020',
    SECONDARY: '#151b2f'
  },
  SYSTEMS: {
    PROJECTS: '#5aa9ff',
    EXPERIENCE: '#ff9b42', 
    EDUCATION: '#38d39f'
  }
}
```

### Ajuster les performances

Dans `src/settings.js`, modifiez les paramètres de performance :

```javascript
PERFORMANCE: {
  REDUCED_EFFECTS: {
    STARFIELD_COUNT: 500,
    ORBIT_SEGMENTS: 32,
    PLANET_SEGMENTS: 6
  }
}
```

## 📧 Configuration du formulaire de contact

### Option 1 : EmailJS (recommandé)

1. Créez un compte sur [EmailJS](https://www.emailjs.com/)
2. Créez un service email (Gmail, Outlook, etc.)
3. Créez un template d'email
4. Ajoutez vos clés dans un fichier `.env` :

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

5. Modifiez `src/ui.js` pour utiliser EmailJS :

```javascript
// Dans handleContactSubmit()
const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    service_id: process.env.VITE_EMAILJS_SERVICE_ID,
    template_id: process.env.VITE_EMAILJS_TEMPLATE_ID,
    user_id: process.env.VITE_EMAILJS_PUBLIC_KEY,
    template_params: formData
  })
});
```

### Option 2 : Formspree (fallback)

1. Créez un compte sur [Formspree](https://formspree.io/)
2. Créez un nouveau formulaire
3. Ajoutez l'endpoint dans `.env` :

```env
VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/YOUR_FORM_ID
```

4. Modifiez `src/ui.js` pour utiliser Formspree :

```javascript
// Dans handleContactSubmit()
const response = await fetch(process.env.VITE_FORMSPREE_ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData)
});
```

## ♿ Accessibilité

### Navigation clavier

- **Tab** : Naviguer entre les éléments
- **Flèches** : Naviguer entre les planètes
- **Entrée** : Sélectionner une planète
- **Échap** : Fermer les panneaux/modals
- **E** : Toggle des effets
- **C** : Ouvrir le contact

### Support des lecteurs d'écran

- Attributs ARIA appropriés
- Annonces en temps réel
- Navigation structurée
- Contraste de couleurs optimisé

### Vérification de conformité

```javascript
// Dans la console du navigateur
const compliance = accessibilityManager.checkWCAGCompliance();
console.log(compliance);
```

## 🎮 Contrôles

### Souris
- **Clic gauche** : Sélectionner une planète
- **Molette** : Zoom
- **Clic droit + glisser** : Rotation de la caméra
- **Clic milieu + glisser** : Translation

### Clavier
- **Tab** : Navigation
- **Flèches** : Navigation entre planètes
- **Entrée** : Sélection
- **Échap** : Fermer

### Mobile
- **Tap** : Sélectionner
- **Pinch** : Zoom
- **Glisser** : Rotation

## ⚡ Optimisations de performance

### Mode "Effets réduits"

Activez automatiquement sur les appareils moins puissants :

```javascript
// Détection automatique
const isLowEndDevice = navigator.hardwareConcurrency <= 2;
if (isLowEndDevice) {
  uiManager.toggleEffects();
}
```

### Paramètres de qualité

```javascript
// Qualité basse
sceneManager.setQuality('low');

// Qualité moyenne
sceneManager.setQuality('medium');

// Qualité haute
sceneManager.setQuality('high');
```

### Monitoring des performances

```javascript
// Obtenir les statistiques
const stats = {
  starfield: starfieldManager.getStats(),
  galaxy: galaxyManager.getStats(),
  navigation: navigationManager.getStats()
};
console.log(stats);
```

## 🐛 Débogage

### Console de développement

```javascript
// Accéder à l'application
window.PortfolioApp

// Obtenir l'état
app.getState()

// Nettoyer les ressources
app.dispose()
```

### Logs détaillés

Activez les logs détaillés dans `src/settings.js` :

```javascript
DEBUG: {
  ENABLED: true,
  LEVEL: 'verbose' // 'error', 'warn', 'info', 'verbose'
}
```

## 🚀 Déploiement

### Build de production

```bash
npm run build
```

### Déploiement sur Vercel

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel --prod
```

### Déploiement sur Netlify

```bash
# Build
npm run build

# Déployer le dossier dist/
```

### Variables d'environnement

N'oubliez pas de configurer les variables d'environnement sur votre plateforme de déploiement :

- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_EMAILJS_PUBLIC_KEY`
- `VITE_FORMSPREE_ENDPOINT`

## 🤝 Contribution

1. Fork le projet
2. Créez une branche (`git checkout -b feature/amazing-feature`)
3. Committez vos changements (`git commit -m 'Add amazing feature'`)
4. Push vers la branche (`git push origin feature/amazing-feature`)
5. Ouvrez une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

- [Three.js](https://threejs.org/) - Bibliothèque 3D
- [Vite](https://vitejs.dev/) - Build tool
- [Google Fonts](https://fonts.google.com/) - Typographie
- [EmailJS](https://www.emailjs.com/) - Service d'email
- [Formspree](https://formspree.io/) - Gestion de formulaires

## 📞 Support

Pour toute question ou problème :

- Ouvrez une [issue](https://github.com/username/three-portfolio/issues)
- Contactez-moi via le formulaire du portfolio
- Email : votre-email@example.com

---

**Créé avec ❤️ et Three.js**
