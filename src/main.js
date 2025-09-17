/**
 * Point d'entrée principal de l'application
 */

import * as THREE from 'three';
import { SETTINGS, PerformanceUtils } from './settings.js';
import sceneManager from './scene.js';
import starfieldManager from './starfield.js';
import galaxyManager from './galaxy.js';
import navigationManager from './navigation.js';
import uiManager from './ui.js';
import accessibilityManager from './accessibility.js';
import portfolioData from './data.js';

class PortfolioApp {
    constructor() {
        this.isInitialized = false;
        this.isLoading = true;
        this.loadingProgress = 0;
        this.lastTime = 0;
        
        // Éléments DOM
        this.preloader = null;
        this.progressBar = null;
        this.canvas = null;
        
        // Managers
        this.managers = {
            scene: sceneManager,
            starfield: starfieldManager,
            galaxy: galaxyManager,
            navigation: navigationManager,
            ui: uiManager,
            accessibility: accessibilityManager,
            data: portfolioData
        };
        
        // État de l'application
        this.currentSystem = 'projects';
        this.currentPlanet = null;
        this.portfolioData = null;
    }

    /**
     * Initialise l'application
     */
    async init() {
        if (this.isInitialized) {
            console.warn('L\'application est déjà initialisée');
            return;
        }

        try {
            console.log('Initialisation du portfolio 3D...');
            
            // Étape 1: Configuration des éléments DOM
            this.setupDOMElements();
            
            // Étape 2: Chargement des données
            await this.loadData();
            
            // Étape 3: Initialisation des managers
            await this.initializeManagers();
            
            // Étape 4: Configuration des callbacks
            this.setupCallbacks();
            
            // Étape 5: Démarrage de l'application
            await this.startApplication();
            
            this.isInitialized = true;
            console.log('Portfolio 3D initialisé avec succès');
            
        } catch (error) {
            console.error('Erreur lors de l\'initialisation:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Configure les éléments DOM
     */
    setupDOMElements() {
        this.preloader = document.getElementById('preloader');
        this.progressBar = document.getElementById('progress-bar');
        this.canvas = document.getElementById('three-canvas');
        
        if (!this.preloader || !this.progressBar || !this.canvas) {
            throw new Error('Éléments DOM requis non trouvés');
        }
    }

    /**
     * Charge les données du portfolio
     */
    async loadData() {
        this.updateLoadingProgress(10, 'Chargement des données...');
        
        try {
            this.portfolioData = await this.managers.data.loadPortfolioData();
            this.updateLoadingProgress(30, 'Données chargées');
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            throw error;
        }
    }

    /**
     * Initialise tous les managers
     */
    async initializeManagers() {
        // Initialiser la scène Three.js
        this.updateLoadingProgress(40, 'Initialisation de la scène 3D...');
        this.managers.scene.init();
        
        // Initialiser le champ d'étoiles
        this.updateLoadingProgress(50, 'Création du champ d\'étoiles...');
        this.managers.starfield.init(this.managers.scene.getScene());
        
        // Initialiser la galaxie
        this.updateLoadingProgress(60, 'Création des systèmes solaires...');
        this.managers.galaxy.init(this.managers.scene.getScene(), this.managers.scene.getCamera());
        
        // Initialiser la navigation
        this.updateLoadingProgress(70, 'Configuration de la navigation...');
        this.managers.navigation.init(
            this.managers.scene.getCamera(),
            this.managers.scene.getControls()
        );
        
        // Initialiser l'UI
        this.updateLoadingProgress(80, 'Configuration de l\'interface...');
        this.managers.ui.init();
        
        // Initialiser l'accessibilité
        this.updateLoadingProgress(90, 'Configuration de l\'accessibilité...');
        this.managers.accessibility.init();
    }

    /**
     * Configure les callbacks entre les managers
     */
    setupCallbacks() {
        // Callbacks de la galaxie
        this.managers.galaxy.setCallbacks({
            onPlanetClick: (planetData, systemData) => {
                this.handlePlanetClick(planetData, systemData);
            },
            onPlanetHover: (planetData, systemData) => {
                this.handlePlanetHover(planetData, systemData);
            },
            onPlanetLeave: (planetData, systemData) => {
                this.handlePlanetLeave(planetData, systemData);
            }
        });
        
        // Callbacks de l'UI
        this.managers.ui.setCallbacks({
            onSystemChange: (systemId) => {
                this.handleSystemChange(systemId);
            },
            onContactSubmit: (formData) => {
                return this.handleContactSubmit(formData);
            },
            onEffectsToggle: (enabled) => {
                this.handleEffectsToggle(enabled);
            }
        });
        
        // Callbacks de l'accessibilité
        this.managers.accessibility.setCallbacks({
            onPlanetSelect: (planet) => {
                this.handlePlanetSelect(planet);
            },
            onSystemFocus: (systemId) => {
                this.handleSystemFocus(systemId);
            },
            onFocusChange: (planet, index) => {
                this.handleFocusChange(planet, index);
            }
        });
        
        // Callbacks de navigation
        this.managers.navigation.setCallbacks({
            onAnimationStart: (target, lookAt) => {
                this.handleAnimationStart(target, lookAt);
            },
            onAnimationComplete: (target, lookAt) => {
                this.handleAnimationComplete(target, lookAt);
            },
            onAnimationProgress: (progress, easedProgress) => {
                this.handleAnimationProgress(progress, easedProgress);
            }
        });
    }

    /**
     * Démarre l'application
     */
    async startApplication() {
        // Créer les systèmes solaires
        this.updateLoadingProgress(95, 'Création des systèmes solaires...');
        await this.createGalaxy();
        
        // Mettre à jour l'accessibilité
        this.updateAccessibilityData();
        
        // Démarrer l'animation
        this.updateLoadingProgress(100, 'Finalisation...');
        this.managers.scene.startAnimation();
        
        // Masquer le preloader
        await this.hidePreloader();
        
        this.isLoading = false;
        console.log('Application démarrée');
    }

    /**
     * Crée la galaxie avec les données du portfolio
     */
    async createGalaxy() {
        if (!this.portfolioData || !this.portfolioData.systems) {
            throw new Error('Données du portfolio non disponibles');
        }
        
        // Créer chaque système
        for (const systemData of this.portfolioData.systems) {
            this.managers.galaxy.createSystem(systemData);
        }
    }

    /**
     * Met à jour les données d'accessibilité
     */
    updateAccessibilityData() {
        const planets = this.managers.data.getPlanets();
        const systems = this.managers.data.getSystems();
        
        this.managers.accessibility.updatePlanetsList(planets);
        this.managers.accessibility.updateSystemsList(systems);
    }

    /**
     * Masque le preloader avec animation
     */
    async hidePreloader() {
        return new Promise((resolve) => {
            setTimeout(() => {
                this.preloader.classList.add('hidden');
                setTimeout(() => {
                    this.preloader.style.display = 'none';
                    resolve();
                }, 500);
            }, 200);
        });
    }

    /**
     * Met à jour la barre de progression
     */
    updateLoadingProgress(progress, message) {
        this.loadingProgress = progress;
        if (this.progressBar) {
            this.progressBar.style.width = `${progress}%`;
        }
        console.log(`${progress}% - ${message}`);
    }

    /**
     * Gère le clic sur une planète
     */
    handlePlanetClick(planetData, systemData) {
        this.currentPlanet = planetData;
        this.managers.ui.openSidePanel(planetData, systemData);
        
        // Voler vers la planète
        const planetPosition = this.getPlanetPosition(planetData, systemData);
        this.managers.navigation.flyToPlanet(planetPosition, planetData);
    }

    /**
     * Gère le survol d'une planète
     */
    handlePlanetHover(planetData, systemData) {
        // Logique de survol si nécessaire
    }

    /**
     * Gère la sortie du survol d'une planète
     */
    handlePlanetLeave(planetData, systemData) {
        // Logique de sortie de survol si nécessaire
    }

    /**
     * Gère le changement de système
     */
    async handleSystemChange(systemId) {
        this.currentSystem = systemId;
        await this.managers.navigation.flyToSystem(systemId);
    }

    /**
     * Gère la soumission du formulaire de contact
     */
    async handleContactSubmit(formData) {
        try {
            // Ici, vous pouvez implémenter l'envoi via EmailJS ou Formspree
            console.log('Données du formulaire:', formData);
            
            // Simulation d'envoi
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Dans un vrai projet, vous feriez :
            // await this.sendEmail(formData);
            
            return true;
        } catch (error) {
            console.error('Erreur lors de l\'envoi:', error);
            throw error;
        }
    }

    /**
     * Gère le toggle des effets
     */
    handleEffectsToggle(enabled) {
        this.managers.scene.setEffectsEnabled(enabled);
        this.managers.starfield.setVisible(enabled);
        this.managers.galaxy.updateQuality();
        this.managers.starfield.updateQuality();
    }

    /**
     * Gère la sélection d'une planète via l'accessibilité
     */
    handlePlanetSelect(planet) {
        const systemData = this.managers.data.getSystemById(planet.systemId);
        this.handlePlanetClick(planet, systemData);
    }

    /**
     * Gère le focus sur un système
     */
    handleSystemFocus(systemId) {
        this.handleSystemChange(systemId);
    }

    /**
     * Gère le changement de focus
     */
    handleFocusChange(planet, index) {
        // Logique de changement de focus si nécessaire
    }

    /**
     * Gère le début d'une animation
     */
    handleAnimationStart(target, lookAt) {
        // Logique de début d'animation si nécessaire
    }

    /**
     * Gère la fin d'une animation
     */
    handleAnimationComplete(target, lookAt) {
        // Logique de fin d'animation si nécessaire
    }

    /**
     * Gère le progrès d'une animation
     */
    handleAnimationProgress(progress, easedProgress) {
        // Logique de progrès d'animation si nécessaire
    }

    /**
     * Obtient la position d'une planète
     */
    getPlanetPosition(planetData, systemData) {
        const systemPosition = SETTINGS.GALAXY.STAR_POSITIONS[systemData.id];
        if (!systemPosition) return new THREE.Vector3();
        
        // Trouver la planète dans la galaxie pour obtenir sa position réelle
        const planetInfo = this.managers.galaxy.getPlanetById(planetData.id);
        if (planetInfo && planetInfo.mesh) {
            // Obtenir la position mondiale de la planète
            const worldPosition = new THREE.Vector3();
            planetInfo.mesh.getWorldPosition(worldPosition);
            return worldPosition;
        }
        
        // Fallback : calculer la position approximative
        const angle = Math.random() * Math.PI * 2;
        const x = systemPosition.x + Math.cos(angle) * planetData.orbit;
        const z = systemPosition.z + Math.sin(angle) * planetData.orbit;
        
        return new THREE.Vector3(x, systemPosition.y, z);
    }

    /**
     * Gère les erreurs d'initialisation
     */
    handleInitializationError(error) {
        console.error('Erreur d\'initialisation:', error);
        
        // Afficher un message d'erreur à l'utilisateur
        const errorMessage = document.createElement('div');
        errorMessage.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 99, 99, 0.9);
            color: white;
            padding: 2rem;
            border-radius: 10px;
            text-align: center;
            z-index: 10000;
        `;
        errorMessage.innerHTML = `
            <h2>Erreur de chargement</h2>
            <p>Impossible de charger le portfolio. Veuillez recharger la page.</p>
            <button onclick="location.reload()" style="
                background: white;
                color: #ff6363;
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 1rem;
            ">Recharger</button>
        `;
        document.body.appendChild(errorMessage);
    }

    /**
     * Boucle d'animation principale
     */
    animate(currentTime) {
        if (!this.isInitialized) return;
        
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Mettre à jour les managers
        this.managers.starfield.update(deltaTime);
        this.managers.galaxy.update(deltaTime);
        
        // Continuer l'animation
        requestAnimationFrame((time) => this.animate(time));
    }

    /**
     * Obtient l'état de l'application
     */
    getState() {
        return {
            isInitialized: this.isInitialized,
            isLoading: this.isLoading,
            loadingProgress: this.loadingProgress,
            currentSystem: this.currentSystem,
            currentPlanet: this.currentPlanet,
            effectsEnabled: this.managers.ui.getState().effectsEnabled
        };
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        // Nettoyer tous les managers
        Object.values(this.managers).forEach(manager => {
            if (manager.dispose) {
                manager.dispose();
            }
        });
        
        this.isInitialized = false;
        console.log('Application nettoyée');
    }
}

// Instance de l'application
const app = new PortfolioApp();

// Initialiser l'application quand le DOM est prêt
document.addEventListener('DOMContentLoaded', () => {
    app.init().catch(error => {
        console.error('Erreur fatale:', error);
    });
});

// Gérer les erreurs non capturées
window.addEventListener('error', (event) => {
    console.error('Erreur non capturée:', event.error);
});

// Gérer les promesses rejetées
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesse rejetée:', event.reason);
});

// Exporter l'application pour le debugging
window.PortfolioApp = app;

export default app;
