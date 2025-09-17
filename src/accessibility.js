/**
 * Gestion de l'accessibilité et de la navigation clavier
 */

import { SETTINGS } from './settings.js';

class AccessibilityManager {
    constructor() {
        this.isInitialized = false;
        this.currentFocusIndex = 0;
        this.planets = [];
        this.systems = [];
        this.focusableElements = [];
        this.isNavigating = false;
        
        // Callbacks
        this.onPlanetSelect = null;
        this.onSystemFocus = null;
        this.onFocusChange = null;
    }

    /**
     * Initialise le gestionnaire d'accessibilité
     */
    init() {
        if (this.isInitialized) {
            console.warn('Le gestionnaire d\'accessibilité est déjà initialisé');
            return;
        }

        this.setupKeyboardNavigation();
        this.setupFocusManagement();
        this.setupScreenReaderSupport();
        this.isInitialized = true;
        console.log('Gestionnaire d\'accessibilité initialisé');
    }

    /**
     * Configure la navigation clavier
     */
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (this.isNavigating) {
                this.handleKeyboardNavigation(e);
            }
        });
    }

    /**
     * Gère la navigation clavier
     */
    handleKeyboardNavigation(e) {
        const key = e.key;
        
        switch (key) {
            case SETTINGS.ACCESSIBILITY.KEYBOARD.NEXT_PLANET:
                e.preventDefault();
                this.focusNextPlanet();
                break;
                
            case SETTINGS.ACCESSIBILITY.KEYBOARD.PREV_PLANET:
                e.preventDefault();
                this.focusPreviousPlanet();
                break;
                
            case SETTINGS.ACCESSIBILITY.KEYBOARD.SELECT_PLANET:
                e.preventDefault();
                this.selectCurrentPlanet();
                break;
                
            case SETTINGS.ACCESSIBILITY.KEYBOARD.CLOSE_PANEL:
                e.preventDefault();
                this.closeCurrentPanel();
                break;
                
            case SETTINGS.ACCESSIBILITY.KEYBOARD.TOGGLE_EFFECTS:
                e.preventDefault();
                this.toggleEffects();
                break;
                
            case SETTINGS.ACCESSIBILITY.KEYBOARD.OPEN_CONTACT:
                e.preventDefault();
                this.openContact();
                break;
        }
    }

    /**
     * Configure la gestion du focus
     */
    setupFocusManagement() {
        // Détecter les changements de focus
        document.addEventListener('focusin', (e) => {
            this.handleFocusIn(e);
        });
        
        document.addEventListener('focusout', (e) => {
            this.handleFocusOut(e);
        });
        
        // Gérer le focus visible
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });
        
        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
    }

    /**
     * Configure le support des lecteurs d'écran
     */
    setupScreenReaderSupport() {
        // Créer une région live pour les annonces
        this.createLiveRegion();
        
        // Configurer les attributs ARIA
        this.setupARIA();
    }

    /**
     * Crée une région live pour les annonces
     */
    createLiveRegion() {
        const liveRegion = document.createElement('div');
        liveRegion.id = 'live-region';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        document.body.appendChild(liveRegion);
    }

    /**
     * Configure les attributs ARIA
     */
    setupARIA() {
        // Navbar
        const navbar = document.getElementById('navbar');
        if (navbar) {
            navbar.setAttribute('role', 'navigation');
            navbar.setAttribute('aria-label', 'Navigation principale');
        }
        
        // Onglets
        const tabs = document.querySelectorAll('.tab-button');
        tabs.forEach((tab, index) => {
            tab.setAttribute('role', 'tab');
            tab.setAttribute('tabindex', index === 0 ? '0' : '-1');
            tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
        });
        
        // Panneau latéral
        const sidePanel = document.getElementById('side-panel');
        if (sidePanel) {
            sidePanel.setAttribute('role', 'complementary');
            sidePanel.setAttribute('aria-label', 'Informations sur la planète sélectionnée');
        }
        
        // Modal de contact
        const contactModal = document.getElementById('contact-modal');
        if (contactModal) {
            contactModal.setAttribute('role', 'dialog');
            contactModal.setAttribute('aria-labelledby', 'contact-title');
            contactModal.setAttribute('aria-modal', 'true');
        }
    }

    /**
     * Met à jour la liste des planètes accessibles
     */
    updatePlanetsList(planets) {
        this.planets = planets;
        this.updateAccessibilityList();
    }

    /**
     * Met à jour la liste des systèmes
     */
    updateSystemsList(systems) {
        this.systems = systems;
    }

    /**
     * Met à jour la liste d'accessibilité
     */
    updateAccessibilityList() {
        const list = document.getElementById('planets-list');
        if (!list) return;
        
        list.innerHTML = '';
        
        this.planets.forEach((planet, index) => {
            const li = document.createElement('li');
            li.textContent = `${planet.label} - ${planet.systemName}`;
            li.setAttribute('tabindex', '0');
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', 'false');
            li.dataset.planetId = planet.id;
            li.dataset.index = index;
            
            li.addEventListener('click', () => {
                this.selectPlanetByIndex(index);
            });
            
            li.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.selectPlanetByIndex(index);
                }
            });
            
            list.appendChild(li);
        });
    }

    /**
     * Active la navigation clavier
     */
    enableKeyboardNavigation() {
        this.isNavigating = true;
        document.body.classList.add('keyboard-navigation');
        this.announce('Navigation clavier activée. Utilisez les flèches pour naviguer entre les planètes.');
    }

    /**
     * Désactive la navigation clavier
     */
    disableKeyboardNavigation() {
        this.isNavigating = false;
        document.body.classList.remove('keyboard-navigation');
    }

    /**
     * Focus sur la planète suivante
     */
    focusNextPlanet() {
        if (this.planets.length === 0) return;
        
        this.currentFocusIndex = (this.currentFocusIndex + 1) % this.planets.length;
        this.updateFocus();
        this.announce(`Planète ${this.currentFocusIndex + 1} sur ${this.planets.length}: ${this.planets[this.currentFocusIndex].label}`);
    }

    /**
     * Focus sur la planète précédente
     */
    focusPreviousPlanet() {
        if (this.planets.length === 0) return;
        
        this.currentFocusIndex = this.currentFocusIndex === 0 ? 
            this.planets.length - 1 : 
            this.currentFocusIndex - 1;
        this.updateFocus();
        this.announce(`Planète ${this.currentFocusIndex + 1} sur ${this.planets.length}: ${this.planets[this.currentFocusIndex].label}`);
    }

    /**
     * Sélectionne la planète actuellement focalisée
     */
    selectCurrentPlanet() {
        if (this.planets.length === 0 || this.currentFocusIndex >= this.planets.length) return;
        
        const planet = this.planets[this.currentFocusIndex];
        this.selectPlanet(planet);
    }

    /**
     * Sélectionne une planète par son index
     */
    selectPlanetByIndex(index) {
        if (index >= 0 && index < this.planets.length) {
            this.currentFocusIndex = index;
            this.selectCurrentPlanet();
        }
    }

    /**
     * Sélectionne une planète
     */
    selectPlanet(planet) {
        this.announce(`${SETTINGS.MESSAGES.ACCESSIBILITY.PLANET_SELECTED} ${planet.label}`);
        
        if (this.onPlanetSelect) {
            this.onPlanetSelect(planet);
        }
    }

    /**
     * Met à jour l'affichage du focus
     */
    updateFocus() {
        // Mettre à jour la liste d'accessibilité
        const listItems = document.querySelectorAll('#planets-list li');
        listItems.forEach((item, index) => {
            const isSelected = index === this.currentFocusIndex;
            item.setAttribute('aria-selected', isSelected.toString());
            item.classList.toggle('focused', isSelected);
        });
        
        // Callback de changement de focus
        if (this.onFocusChange) {
            this.onFocusChange(this.planets[this.currentFocusIndex], this.currentFocusIndex);
        }
    }

    /**
     * Ferme le panneau actuel
     */
    closeCurrentPanel() {
        // Logique pour fermer le panneau actuellement ouvert
        const sidePanel = document.getElementById('side-panel');
        if (sidePanel && sidePanel.classList.contains('open')) {
            sidePanel.classList.remove('open');
            this.announce('Panneau fermé');
        }
        
        const contactModal = document.getElementById('contact-modal');
        if (contactModal && contactModal.classList.contains('open')) {
            contactModal.classList.remove('open');
            this.announce('Modal de contact fermé');
        }
    }

    /**
     * Active/désactive les effets
     */
    toggleEffects() {
        const effectsToggle = document.getElementById('effects-toggle');
        if (effectsToggle) {
            effectsToggle.click();
        }
    }

    /**
     * Ouvre le modal de contact
     */
    openContact() {
        const contactBtn = document.getElementById('contact-btn');
        if (contactBtn) {
            contactBtn.click();
        }
    }

    /**
     * Gère l'entrée du focus
     */
    handleFocusIn(e) {
        const element = e.target;
        
        // Ajouter la classe de focus visible
        element.classList.add('focus-visible');
        
        // Gérer le focus sur les éléments interactifs
        if (element.classList.contains('tab-button')) {
            this.handleTabFocus(element);
        }
    }

    /**
     * Gère la sortie du focus
     */
    handleFocusOut(e) {
        const element = e.target;
        element.classList.remove('focus-visible');
    }

    /**
     * Gère le focus sur les onglets
     */
    handleTabFocus(tab) {
        const systemId = tab.dataset.system;
        if (systemId && this.onSystemFocus) {
            this.onSystemFocus(systemId);
        }
    }

    /**
     * Annonce un message aux lecteurs d'écran
     */
    announce(message) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
        }
    }

    /**
     * Obtient les informations d'accessibilité
     */
    getAccessibilityInfo() {
        return {
            isNavigating: this.isNavigating,
            currentFocusIndex: this.currentFocusIndex,
            totalPlanets: this.planets.length,
            currentPlanet: this.planets[this.currentFocusIndex] || null
        };
    }

    /**
     * Vérifie la conformité WCAG
     */
    checkWCAGCompliance() {
        const issues = [];
        
        // Vérifier le contraste des couleurs
        const lowContrastElements = this.checkColorContrast();
        if (lowContrastElements.length > 0) {
            issues.push(`Éléments avec contraste insuffisant: ${lowContrastElements.join(', ')}`);
        }
        
        // Vérifier les attributs ARIA
        const missingARIA = this.checkMissingARIA();
        if (missingARIA.length > 0) {
            issues.push(`Attributs ARIA manquants: ${missingARIA.join(', ')}`);
        }
        
        // Vérifier la navigation clavier
        const keyboardIssues = this.checkKeyboardNavigation();
        if (keyboardIssues.length > 0) {
            issues.push(`Problèmes de navigation clavier: ${keyboardIssues.join(', ')}`);
        }
        
        return {
            compliant: issues.length === 0,
            issues: issues
        };
    }

    /**
     * Vérifie le contraste des couleurs
     */
    checkColorContrast() {
        const issues = [];
        // Implémentation simplifiée - dans un vrai projet, utiliser une bibliothèque dédiée
        return issues;
    }

    /**
     * Vérifie les attributs ARIA manquants
     */
    checkMissingARIA() {
        const issues = [];
        
        // Vérifier les boutons sans labels
        const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
        buttons.forEach(button => {
            if (!button.textContent.trim()) {
                issues.push(`Bouton sans label: ${button.className}`);
            }
        });
        
        return issues;
    }

    /**
     * Vérifie la navigation clavier
     */
    checkKeyboardNavigation() {
        const issues = [];
        
        // Vérifier que tous les éléments interactifs sont accessibles au clavier
        const interactiveElements = document.querySelectorAll('button, a, input, textarea, select');
        interactiveElements.forEach(element => {
            if (element.tabIndex === -1 && !element.disabled) {
                issues.push(`Élément non accessible au clavier: ${element.tagName}`);
            }
        });
        
        return issues;
    }

    /**
     * Définit les callbacks
     */
    setCallbacks(callbacks) {
        this.onPlanetSelect = callbacks.onPlanetSelect;
        this.onSystemFocus = callbacks.onSystemFocus;
        this.onFocusChange = callbacks.onFocusChange;
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        document.removeEventListener('keydown', this.handleKeyboardNavigation);
        document.removeEventListener('focusin', this.handleFocusIn);
        document.removeEventListener('focusout', this.handleFocusOut);
        
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.remove();
        }
        
        this.isInitialized = false;
        console.log('Gestionnaire d\'accessibilité nettoyé');
    }
}

// Instance singleton
const accessibilityManager = new AccessibilityManager();

export default accessibilityManager;
