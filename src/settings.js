/**
 * Configuration et constantes pour le portfolio 3D
 */

export const SETTINGS = {
    // Couleurs de la palette
    COLORS: {
        // Fond cosmique
        BACKGROUND: {
            PRIMARY: '#0b1020',
            SECONDARY: '#151b2f'
        },
        
        // Systèmes
        SYSTEMS: {
            PROJECTS: '#5aa9ff',
            EXPERIENCE: '#ff9b42', 
            EDUCATION: '#38d39f'
        },
        
        // UI
        UI: {
            TEXT_PRIMARY: '#ffffff',
            TEXT_SECONDARY: '#a0a8c0',
            TEXT_MUTED: '#e0e8f0',
            GLASS: 'rgba(255, 255, 255, 0.1)',
            BORDER: 'rgba(255, 255, 255, 0.1)'
        }
    },
    
    // Configuration de la scène 3D
    SCENE: {
        FOV: 75,
        NEAR: 0.1,
        FAR: 1000,
        INITIAL_CAMERA_POSITION: { x: 0, y: 5, z: 15 },
        INITIAL_CAMERA_LOOK_AT: { x: 0, y: 0, z: 0 }
    },
    
    // Configuration des systèmes solaires
    GALAXY: {
        // Position des étoiles (centres des systèmes)
        STAR_POSITIONS: {
            PROJECTS: { x: -12, y: 0, z: 0 },
            EXPERIENCE: { x: 0, y: 0, z: 0 },
            EDUCATION: { x: 12, y: 0, z: 0 }
        },
        
        // Taille des étoiles
        STAR_RADIUS: 1.2,
        
        // Configuration des orbites
        ORBIT: {
            MIN_RADIUS: 3.5,
            MAX_RADIUS: 8.0,
            LINE_SEGMENTS: 64,
            LINE_WIDTH: 2
        },
        
        // Configuration des planètes
        PLANET: {
            MIN_RADIUS: 0.3,
            MAX_RADIUS: 0.7,
            SEGMENTS: 8, // Low-poly
            RINGS: 3
        },
        
        // Vitesses d'animation
        ANIMATION: {
            ORBIT_SPEED: 0.002,
            ROTATION_SPEED: 0.005,
            HOVER_SCALE: 1.1,
            HOVER_GLOW_INTENSITY: 0.3
        }
    },
    
    // Configuration du champ d'étoiles
    STARFIELD: {
        COUNT: 2000,
        SIZE: 0.5,
        SPEED: 0.001,
        DEPTH: 100,
        FADE_DISTANCE: 50
    },
    
    // Configuration de la caméra et navigation
    CAMERA: {
        // Vitesses de transition
        FLY_SPEED: 0.02,
        FLY_EASING: 0.1,
        
        // Positions de focus pour chaque système
        FOCUS_POSITIONS: {
            PROJECTS: { x: -12, y: 2, z: 8 },
            EXPERIENCE: { x: 0, y: 2, z: 8 },
            EDUCATION: { x: 12, y: 2, z: 8 }
        },
        
        // Contrôles OrbitControls
        ORBIT: {
            ENABLE_DAMPING: true,
            DAMPING_FACTOR: 0.05,
            ENABLE_ZOOM: true,
            ZOOM_SPEED: 1.0,
            ENABLE_PAN: true,
            PAN_SPEED: 0.8,
            ENABLE_ROTATE: true,
            ROTATE_SPEED: 0.5,
            MIN_DISTANCE: 3,
            MAX_DISTANCE: 50
        }
    },
    
    // Configuration de l'éclairage
    LIGHTING: {
        AMBIENT: {
            COLOR: 0x404040,
            INTENSITY: 0.3
        },
        DIRECTIONAL: {
            COLOR: 0xffffff,
            INTENSITY: 0.8,
            POSITION: { x: 10, y: 10, z: 5 }
        },
        POINT: {
            COLOR: 0xffffff,
            INTENSITY: 0.5,
            DISTANCE: 100,
            DECAY: 2
        }
    },
    
    // Configuration des matériaux
    MATERIALS: {
        STAR: {
            EMISSIVE: 0xffffff,
            EMISSIVE_INTENSITY: 0.8
        },
        PLANET: {
            ROUGHNESS: 0.8,
            METALNESS: 0.1
        },
        ORBIT: {
            TRANSPARENT: true,
            OPACITY: 0.3
        }
    },
    
    // Configuration de l'UI
    UI: {
        // Panneau latéral
        SIDE_PANEL: {
            WIDTH: 400,
            ANIMATION_DURATION: 400
        },
        
        // Modal de contact
        MODAL: {
            ANIMATION_DURATION: 300,
            BACKDROP_BLUR: 5
        },
        
        // Navbar
        NAVBAR: {
            HEIGHT: 70,
            BLUR_INTENSITY: 10
        }
    },
    
    // Configuration des performances
    PERFORMANCE: {
        // Réduction des effets
        REDUCED_EFFECTS: {
            STARFIELD_COUNT: 500,
            ORBIT_SEGMENTS: 32,
            PLANET_SEGMENTS: 6,
            ANIMATION_SPEED_MULTIPLIER: 0.5
        },
        
        // Limites de performance
        MAX_PARTICLES: 3000,
        MAX_PLANETS: 20,
        TARGET_FPS: 60
    },
    
    // Configuration de l'accessibilité
    ACCESSIBILITY: {
        // Navigation clavier
        KEYBOARD: {
            NEXT_PLANET: 'ArrowRight',
            PREV_PLANET: 'ArrowLeft',
            SELECT_PLANET: 'Enter',
            CLOSE_PANEL: 'Escape',
            TOGGLE_EFFECTS: 'e',
            OPEN_CONTACT: 'c'
        },
        
        // Focus management
        FOCUS: {
            OUTLINE_COLOR: '#5aa9ff',
            OUTLINE_WIDTH: 2,
            OUTLINE_OFFSET: 2
        }
    },
    
    // Configuration des données
    DATA: {
        PORTFOLIO_URL: '/data/portfolio.json',
        CACHE_DURATION: 300000 // 5 minutes
    },
    
    // Configuration des services externes
    SERVICES: {
        // EmailJS (optionnel)
        EMAILJS: {
            SERVICE_ID: process.env.VITE_EMAILJS_SERVICE_ID || '',
            TEMPLATE_ID: process.env.VITE_EMAILJS_TEMPLATE_ID || '',
            PUBLIC_KEY: process.env.VITE_EMAILJS_PUBLIC_KEY || ''
        },
        
        // Formspree (fallback)
        FORMSPREE: {
            ENDPOINT: process.env.VITE_FORMSPREE_ENDPOINT || '',
            ENABLED: true
        }
    },
    
    // Messages et textes
    MESSAGES: {
        LOADING: {
            TITLE: 'Chargement du portfolio...',
            SUBTITLE: 'Préparation de l\'univers 3D'
        },
        CONTACT: {
            SUCCESS: 'Message envoyé avec succès !',
            ERROR: 'Erreur lors de l\'envoi du message.',
            SENDING: 'Envoi en cours...'
        },
        ACCESSIBILITY: {
            PLANET_SELECTED: 'Planète sélectionnée :',
            SYSTEM_FOCUSED: 'Système focalisé :',
            PANEL_OPENED: 'Panneau d\'informations ouvert',
            PANEL_CLOSED: 'Panneau d\'informations fermé'
        }
    }
};

// Fonctions utilitaires pour les couleurs
export const ColorUtils = {
    /**
     * Convertit une couleur hex en Three.js Color
     */
    hexToThreeColor(hex) {
        return new THREE.Color(hex);
    },
    
    /**
     * Génère une couleur aléatoire dans la palette
     */
    randomSystemColor() {
        const colors = Object.values(SETTINGS.COLORS.SYSTEMS);
        return colors[Math.floor(Math.random() * colors.length)];
    },
    
    /**
     * Interpole entre deux couleurs
     */
    lerpColor(color1, color2, factor) {
        const c1 = new THREE.Color(color1);
        const c2 = new THREE.Color(color2);
        return c1.lerp(c2, factor);
    }
};

// Fonctions utilitaires pour les mathématiques
export const MathUtils = {
    /**
     * Fonction d'easing pour les animations
     */
    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
    
    /**
     * Fonction d'easing pour les transitions de caméra
     */
    easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    },
    
    /**
     * Génère un nombre aléatoire dans une plage
     */
    randomRange(min, max) {
        return Math.random() * (max - min) + min;
    },
    
    /**
     * Mappe une valeur d'une plage à une autre
     */
    map(value, inMin, inMax, outMin, outMax) {
        return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
    },
    
    /**
     * Contraint une valeur dans une plage
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
};

// Fonctions utilitaires pour les performances
export const PerformanceUtils = {
    /**
     * Vérifie si les effets réduits sont activés
     */
    isReducedEffectsEnabled() {
        return localStorage.getItem('reducedEffects') === 'true';
    },
    
    /**
     * Active/désactive les effets réduits
     */
    setReducedEffects(enabled) {
        localStorage.setItem('reducedEffects', enabled.toString());
    },
    
    /**
     * Obtient la configuration de performance actuelle
     */
    getPerformanceConfig() {
        const isReduced = this.isReducedEffectsEnabled();
        return isReduced ? SETTINGS.PERFORMANCE.REDUCED_EFFECTS : SETTINGS.PERFORMANCE;
    }
};

export default SETTINGS;
