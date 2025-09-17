/**
 * Gestion de l'interface utilisateur
 */

import { SETTINGS } from './settings.js';

class UIManager {
    constructor() {
        this.elements = {};
        this.isInitialized = false;
        this.currentSystem = 'projects';
        this.currentPlanet = null;
        this.sidePanelOpen = false;
        this.contactModalOpen = false;
        this.effectsEnabled = true;
        
        // Callbacks
        this.onSystemChange = null;
        this.onContactSubmit = null;
        this.onEffectsToggle = null;
    }

    /**
     * Initialise l'interface utilisateur
     */
    init() {
        if (this.isInitialized) {
            console.warn('L\'UI est déjà initialisée');
            return;
        }

        this.cacheElements();
        this.setupEventListeners();
        this.loadUserPreferences();
        this.isInitialized = true;
        console.log('Interface utilisateur initialisée');
    }

    /**
     * Met en cache les éléments DOM
     */
    cacheElements() {
        this.elements = {
            // Navbar
            navbar: document.getElementById('navbar'),
            navbarTabs: document.querySelectorAll('.tab-button'),
            contactBtn: document.getElementById('contact-btn'),
            effectsToggle: document.getElementById('effects-toggle'),
            
            // Panneau latéral
            sidePanel: document.getElementById('side-panel'),
            panelTitle: document.getElementById('panel-title'),
            panelSubtitle: document.getElementById('panel-subtitle'),
            panelDescription: document.getElementById('panel-description'),
            
            // Modal de contact
            contactModal: document.getElementById('contact-modal'),
            contactClose: document.getElementById('contact-close'),
            contactForm: document.getElementById('contact-form'),
            formSubmit: document.getElementById('form-submit'),
            formMessage: document.getElementById('form-message'),
            
            // Champs du formulaire
            contactName: document.getElementById('contact-name'),
            contactEmail: document.getElementById('contact-email'),
            contactMessage: document.getElementById('contact-message')
        };
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        // Onglets de navigation
        this.elements.navbarTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const systemId = e.target.dataset.system;
                this.switchSystem(systemId);
            });
        });

        // Bouton de contact
        this.elements.contactBtn.addEventListener('click', () => {
            this.openContactModal();
        });

        // Toggle des effets
        this.elements.effectsToggle.addEventListener('click', () => {
            this.toggleEffects();
        });

        // Fermeture du modal de contact
        this.elements.contactClose.addEventListener('click', () => {
            this.closeContactModal();
        });

        // Fermeture du modal en cliquant à l'extérieur
        this.elements.contactModal.addEventListener('click', (e) => {
            if (e.target === this.elements.contactModal) {
                this.closeContactModal();
            }
        });

        // Soumission du formulaire de contact
        this.elements.contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleContactSubmit();
        });

        // Fermeture avec Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.contactModalOpen) {
                    this.closeContactModal();
                } else if (this.sidePanelOpen) {
                    this.closeSidePanel();
                }
            }
        });
    }

    /**
     * Charge les préférences utilisateur
     */
    loadUserPreferences() {
        // Charger l'état des effets
        const savedEffects = localStorage.getItem('effectsEnabled');
        if (savedEffects !== null) {
            this.effectsEnabled = savedEffects === 'true';
            this.updateEffectsToggle();
        }
    }

    /**
     * Sauvegarde les préférences utilisateur
     */
    saveUserPreferences() {
        localStorage.setItem('effectsEnabled', this.effectsEnabled.toString());
    }

    /**
     * Change de système
     */
    switchSystem(systemId) {
        if (this.currentSystem === systemId) return;

        // Mettre à jour l'onglet actif
        this.elements.navbarTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.system === systemId);
        });

        this.currentSystem = systemId;

        // Callback
        if (this.onSystemChange) {
            this.onSystemChange(systemId);
        }

        console.log(`Système changé: ${systemId}`);
    }

    /**
     * Ouvre le panneau latéral
     */
    openSidePanel(planetData, systemData) {
        this.currentPlanet = planetData;
        this.sidePanelOpen = true;
        
        // Mettre à jour le contenu
        this.updateSidePanelContent(planetData, systemData);
        
        // Afficher le panneau
        this.elements.sidePanel.classList.add('open');
        
        // Annoncer pour l'accessibilité
        this.announceToScreenReader(
            `${SETTINGS.MESSAGES.ACCESSIBILITY.PANEL_OPENED} ${planetData.label}`
        );
    }

    /**
     * Ferme le panneau latéral
     */
    closeSidePanel() {
        this.sidePanelOpen = false;
        this.currentPlanet = null;
        
        // Masquer le panneau
        this.elements.sidePanel.classList.remove('open');
        
        // Annoncer pour l'accessibilité
        this.announceToScreenReader(SETTINGS.MESSAGES.ACCESSIBILITY.PANEL_CLOSED);
    }

    /**
     * Met à jour le contenu du panneau latéral
     */
    updateSidePanelContent(planetData, systemData) {
        // Titre
        this.elements.panelTitle.textContent = planetData.label;
        
        // Sous-titre
        this.elements.panelSubtitle.textContent = `${planetData.role} • ${planetData.date}`;
        
        // Description
        this.elements.panelDescription.innerHTML = this.createPlanetDescription(planetData, systemData);
    }

    /**
     * Crée la description d'une planète
     */
    createPlanetDescription(planetData, systemData) {
        let html = `<p>${planetData.desc}</p>`;
        
        // Badges technologiques
        if (planetData.tech && planetData.tech.length > 0) {
            html += '<div class="tech-badges">';
            planetData.tech.forEach(tech => {
                html += `<span class="tech-badge">${tech}</span>`;
            });
            html += '</div>';
        }
        
        // Liens
        if (planetData.links && Object.keys(planetData.links).length > 0) {
            html += '<div class="panel-links">';
            
            if (planetData.links.github) {
                html += `<a href="${planetData.links.github}" target="_blank" rel="noopener" class="panel-link github">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                    GitHub
                </a>`;
            }
            
            if (planetData.links.demo) {
                html += `<a href="${planetData.links.demo}" target="_blank" rel="noopener" class="panel-link demo">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                    Démo
                </a>`;
            }
            
            if (planetData.links.site) {
                html += `<a href="${planetData.links.site}" target="_blank" rel="noopener" class="panel-link site">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M10 6H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2v-4h-2v4H6V8h4V6zm4-4h2v2h-2V2zm0 4h2v2h-2V6zm0 4h2v2h-2v-2z"/>
                    </svg>
                    Site
                </a>`;
            }
            
            if (planetData.links.certif) {
                html += `<a href="${planetData.links.certif}" target="_blank" rel="noopener" class="panel-link site">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    Certificat
                </a>`;
            }
            
            html += '</div>';
        }
        
        return html;
    }

    /**
     * Ouvre le modal de contact
     */
    openContactModal() {
        this.contactModalOpen = true;
        this.elements.contactModal.classList.add('open');
        document.body.style.overflow = 'hidden';
        
        // Focus sur le premier champ
        setTimeout(() => {
            this.elements.contactName.focus();
        }, 100);
    }

    /**
     * Ferme le modal de contact
     */
    closeContactModal() {
        this.contactModalOpen = false;
        this.elements.contactModal.classList.remove('open');
        document.body.style.overflow = '';
        
        // Réinitialiser le formulaire
        this.elements.contactForm.reset();
        this.hideFormMessage();
    }

    /**
     * Gère la soumission du formulaire de contact
     */
    async handleContactSubmit() {
        const formData = new FormData(this.elements.contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message')
        };

        // Validation côté client
        if (!this.validateContactForm(data)) {
            return;
        }

        // Désactiver le bouton de soumission
        this.elements.formSubmit.disabled = true;
        this.elements.formSubmit.textContent = SETTINGS.MESSAGES.CONTACT.SENDING;

        try {
            // Callback de soumission
            if (this.onContactSubmit) {
                await this.onContactSubmit(data);
            }
            
            this.showFormMessage(SETTINGS.MESSAGES.CONTACT.SUCCESS, 'success');
            this.elements.contactForm.reset();
            
            // Fermer le modal après un délai
            setTimeout(() => {
                this.closeContactModal();
            }, 2000);
            
        } catch (error) {
            console.error('Erreur lors de l\'envoi du message:', error);
            this.showFormMessage(SETTINGS.MESSAGES.CONTACT.ERROR, 'error');
        } finally {
            // Réactiver le bouton de soumission
            this.elements.formSubmit.disabled = false;
            this.elements.formSubmit.textContent = 'Envoyer le message';
        }
    }

    /**
     * Valide le formulaire de contact
     */
    validateContactForm(data) {
        let isValid = true;
        
        // Validation du nom
        if (!data.name || data.name.trim().length < 2) {
            this.showFieldError('contact-name', 'Le nom doit contenir au moins 2 caractères');
            isValid = false;
        } else {
            this.clearFieldError('contact-name');
        }
        
        // Validation de l'email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            this.showFieldError('contact-email', 'Veuillez entrer une adresse email valide');
            isValid = false;
        } else {
            this.clearFieldError('contact-email');
        }
        
        // Validation du message
        if (!data.message || data.message.trim().length < 10) {
            this.showFieldError('contact-message', 'Le message doit contenir au moins 10 caractères');
            isValid = false;
        } else {
            this.clearFieldError('contact-message');
        }
        
        return isValid;
    }

    /**
     * Affiche une erreur de champ
     */
    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        field.style.borderColor = '#ff6363';
        
        // Créer ou mettre à jour le message d'erreur
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            errorElement.style.color = '#ff6363';
            errorElement.style.fontSize = '0.8rem';
            errorElement.style.marginTop = '0.25rem';
            field.parentNode.appendChild(errorElement);
        }
        errorElement.textContent = message;
    }

    /**
     * Efface l'erreur d'un champ
     */
    clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        field.style.borderColor = '';
        
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    /**
     * Affiche un message dans le formulaire
     */
    showFormMessage(message, type) {
        this.elements.formMessage.textContent = message;
        this.elements.formMessage.className = `form-message ${type}`;
        this.elements.formMessage.style.display = 'block';
        
        // Masquer après 5 secondes
        setTimeout(() => {
            this.hideFormMessage();
        }, 5000);
    }

    /**
     * Masque le message du formulaire
     */
    hideFormMessage() {
        this.elements.formMessage.style.display = 'none';
    }

    /**
     * Active/désactive les effets
     */
    toggleEffects() {
        this.effectsEnabled = !this.effectsEnabled;
        this.updateEffectsToggle();
        this.saveUserPreferences();
        
        // Callback
        if (this.onEffectsToggle) {
            this.onEffectsToggle(this.effectsEnabled);
        }
    }

    /**
     * Met à jour l'état du toggle des effets
     */
    updateEffectsToggle() {
        this.elements.effectsToggle.classList.toggle('active', this.effectsEnabled);
        this.elements.effectsToggle.textContent = this.effectsEnabled ? 'Effets' : 'Effets';
    }

    /**
     * Annonce un message aux lecteurs d'écran
     */
    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }

    /**
     * Définit les callbacks
     */
    setCallbacks(callbacks) {
        this.onSystemChange = callbacks.onSystemChange;
        this.onContactSubmit = callbacks.onContactSubmit;
        this.onEffectsToggle = callbacks.onEffectsToggle;
    }

    /**
     * Obtient l'état actuel de l'UI
     */
    getState() {
        return {
            currentSystem: this.currentSystem,
            currentPlanet: this.currentPlanet,
            sidePanelOpen: this.sidePanelOpen,
            contactModalOpen: this.contactModalOpen,
            effectsEnabled: this.effectsEnabled
        };
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        // Supprimer les écouteurs d'événements
        this.elements.navbarTabs.forEach(tab => {
            tab.removeEventListener('click', this.switchSystem);
        });
        
        this.elements.contactBtn.removeEventListener('click', this.openContactModal);
        this.elements.effectsToggle.removeEventListener('click', this.toggleEffects);
        this.elements.contactClose.removeEventListener('click', this.closeContactModal);
        this.elements.contactModal.removeEventListener('click', this.closeContactModal);
        this.elements.contactForm.removeEventListener('submit', this.handleContactSubmit);
        
        this.isInitialized = false;
        console.log('Interface utilisateur nettoyée');
    }
}

// Instance singleton
const uiManager = new UIManager();

export default uiManager;
