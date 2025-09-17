/**
 * Gestion de la navigation et des transitions de caméra
 */

import * as THREE from 'three';
import { SETTINGS, MathUtils } from './settings.js';

class NavigationManager {
    constructor() {
        this.camera = null;
        this.controls = null;
        this.isAnimating = false;
        this.animationId = null;
        this.currentTarget = null;
        this.animationStartTime = 0;
        this.animationDuration = 0;
        this.startPosition = new THREE.Vector3();
        this.startTarget = new THREE.Vector3();
        this.targetPosition = new THREE.Vector3();
        this.targetLookAt = new THREE.Vector3();
        
        // Callbacks
        this.onAnimationStart = null;
        this.onAnimationComplete = null;
        this.onAnimationProgress = null;
    }

    /**
     * Initialise le gestionnaire de navigation
     */
    init(camera, controls) {
        this.camera = camera;
        this.controls = controls;
        console.log('Gestionnaire de navigation initialisé');
    }

    /**
     * Fait voler la caméra vers une position cible
     */
    flyTo(targetPosition, targetLookAt, duration = 2000, easing = 'easeOutQuart') {
        if (this.isAnimating) {
            console.warn('Une animation est déjà en cours');
            return Promise.reject(new Error('Animation en cours'));
        }

        return new Promise((resolve, reject) => {
            this.isAnimating = true;
            this.animationStartTime = performance.now();
            this.animationDuration = duration;
            this.currentTarget = targetPosition;
            
            // Position de départ
            this.startPosition.copy(this.camera.position);
            this.startTarget.copy(this.controls.target);
            
            // Position cible
            this.targetPosition.copy(targetPosition);
            this.targetLookAt.copy(targetLookAt || targetPosition);
            
            // Callback de début
            if (this.onAnimationStart) {
                this.onAnimationStart(targetPosition, targetLookAt);
            }
            
            // Démarrer l'animation
            this.animate(resolve, reject, easing);
        });
    }

    /**
     * Fait voler la caméra vers un système
     */
    flyToSystem(systemId, duration = 2000) {
        const focusPosition = SETTINGS.CAMERA.FOCUS_POSITIONS[systemId];
        if (!focusPosition) {
            console.error(`Position de focus inconnue pour le système: ${systemId}`);
            return Promise.reject(new Error('Système inconnu'));
        }

        const position = new THREE.Vector3(
            focusPosition.x,
            focusPosition.y,
            focusPosition.z
        );
        
        const lookAt = new THREE.Vector3(
            focusPosition.x,
            0,
            focusPosition.z - 2
        );

        return this.flyTo(position, lookAt, duration);
    }

    /**
     * Fait voler la caméra vers une planète
     */
    flyToPlanet(planetPosition, planetData, duration = 1500) {
        // Position de la caméra pour voir la planète
        const offset = new THREE.Vector3(0, 2, 3);
        const position = planetPosition.clone().add(offset);
        
        // Regarder vers la planète
        const lookAt = planetPosition.clone();
        
        return this.flyTo(position, lookAt, duration);
    }

    /**
     * Retourne à la vue d'ensemble
     */
    flyToOverview(duration = 2000) {
        const position = new THREE.Vector3(
            SETTINGS.SCENE.INITIAL_CAMERA_POSITION.x,
            SETTINGS.SCENE.INITIAL_CAMERA_POSITION.y,
            SETTINGS.SCENE.INITIAL_CAMERA_POSITION.z
        );
        
        const lookAt = new THREE.Vector3(
            SETTINGS.SCENE.INITIAL_CAMERA_LOOK_AT.x,
            SETTINGS.SCENE.INITIAL_CAMERA_LOOK_AT.y,
            SETTINGS.SCENE.INITIAL_CAMERA_LOOK_AT.z
        );

        return this.flyTo(position, lookAt, duration);
    }

    /**
     * Boucle d'animation pour les transitions
     */
    animate(resolve, reject, easing) {
        const currentTime = performance.now();
        const elapsed = currentTime - this.animationStartTime;
        const progress = Math.min(elapsed / this.animationDuration, 1);
        
        // Appliquer la fonction d'easing
        const easedProgress = this.applyEasing(progress, easing);
        
        // Interpoler la position de la caméra
        this.camera.position.lerpVectors(this.startPosition, this.targetPosition, easedProgress);
        
        // Interpoler la cible des contrôles
        this.controls.target.lerpVectors(this.startTarget, this.targetLookAt, easedProgress);
        
        // Mettre à jour les contrôles
        this.controls.update();
        
        // Callback de progression
        if (this.onAnimationProgress) {
            this.onAnimationProgress(progress, easedProgress);
        }
        
        if (progress < 1) {
            // Continuer l'animation
            this.animationId = requestAnimationFrame(() => {
                this.animate(resolve, reject, easing);
            });
        } else {
            // Animation terminée
            this.isAnimating = false;
            this.animationId = null;
            this.currentTarget = null;
            
            // Callback de fin
            if (this.onAnimationComplete) {
                this.onAnimationComplete(this.targetPosition, this.targetLookAt);
            }
            
            resolve();
        }
    }

    /**
     * Applique une fonction d'easing
     */
    applyEasing(t, easing) {
        switch (easing) {
            case 'linear':
                return t;
            case 'easeInCubic':
                return t * t * t;
            case 'easeOutCubic':
                return 1 - Math.pow(1 - t, 3);
            case 'easeInOutCubic':
                return MathUtils.easeInOutCubic(t);
            case 'easeOutQuart':
                return MathUtils.easeOutQuart(t);
            case 'easeInOutQuart':
                return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
            case 'easeOutExpo':
                return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
            case 'easeInOutExpo':
                return t === 0 ? 0 : t === 1 ? 1 : t < 0.5 
                    ? Math.pow(2, 20 * t - 10) / 2 
                    : (2 - Math.pow(2, -20 * t + 10)) / 2;
            case 'easeOutBack':
                const c1 = 1.70158;
                const c3 = c1 + 1;
                return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
            case 'easeInOutBack':
                const c2 = 1.70158 * 1.525;
                return t < 0.5
                    ? (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2
                    : (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
            default:
                return MathUtils.easeOutQuart(t);
        }
    }

    /**
     * Annule l'animation en cours
     */
    cancelAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.isAnimating = false;
        this.currentTarget = null;
    }

    /**
     * Vérifie si une animation est en cours
     */
    isAnimating() {
        return this.isAnimating;
    }

    /**
     * Obtient la position cible actuelle
     */
    getCurrentTarget() {
        return this.currentTarget;
    }

    /**
     * Définit la vitesse de vol par défaut
     */
    setDefaultSpeed(speed) {
        this.defaultSpeed = speed;
    }

    /**
     * Obtient la position optimale pour observer un objet
     */
    getOptimalViewPosition(objectPosition, objectRadius = 1) {
        const distance = objectRadius * 3; // Distance de 3x le rayon de l'objet
        const offset = new THREE.Vector3(0, 0.5, 1).normalize().multiplyScalar(distance);
        return objectPosition.clone().add(offset);
    }

    /**
     * Calcule la position de la caméra pour un groupe d'objets
     */
    getGroupViewPosition(positions, padding = 2) {
        if (positions.length === 0) return new THREE.Vector3();
        
        // Calculer le centre
        const center = new THREE.Vector3();
        positions.forEach(pos => center.add(pos));
        center.divideScalar(positions.length);
        
        // Calculer la distance maximale
        let maxDistance = 0;
        positions.forEach(pos => {
            const distance = center.distanceTo(pos);
            maxDistance = Math.max(maxDistance, distance);
        });
        
        // Position de la caméra
        const distance = maxDistance * padding;
        return new THREE.Vector3(center.x, center.y + distance * 0.3, center.z + distance);
    }

    /**
     * Effectue un zoom sur un objet
     */
    zoomTo(objectPosition, zoomLevel = 1, duration = 1000) {
        const currentDistance = this.camera.position.distanceTo(objectPosition);
        const targetDistance = currentDistance / zoomLevel;
        
        const direction = this.camera.position.clone().sub(objectPosition).normalize();
        const targetPosition = objectPosition.clone().add(direction.multiplyScalar(targetDistance));
        
        return this.flyTo(targetPosition, objectPosition, duration);
    }

    /**
     * Effectue une rotation autour d'un point
     */
    orbitAround(center, radius, angle, duration = 2000) {
        const currentAngle = Math.atan2(
            this.camera.position.z - center.z,
            this.camera.position.x - center.x
        );
        const targetAngle = currentAngle + angle;
        
        const targetPosition = new THREE.Vector3(
            center.x + Math.cos(targetAngle) * radius,
            this.camera.position.y,
            center.z + Math.sin(targetAngle) * radius
        );
        
        return this.flyTo(targetPosition, center, duration);
    }

    /**
     * Définit les callbacks
     */
    setCallbacks(callbacks) {
        this.onAnimationStart = callbacks.onAnimationStart;
        this.onAnimationComplete = callbacks.onAnimationComplete;
        this.onAnimationProgress = callbacks.onAnimationProgress;
    }

    /**
     * Obtient les statistiques de navigation
     */
    getStats() {
        return {
            isAnimating: this.isAnimating,
            currentTarget: this.currentTarget,
            animationProgress: this.isAnimating ? 
                Math.min((performance.now() - this.animationStartTime) / this.animationDuration, 1) : 0
        };
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        this.cancelAnimation();
        this.camera = null;
        this.controls = null;
        this.onAnimationStart = null;
        this.onAnimationComplete = null;
        this.onAnimationProgress = null;
        console.log('Gestionnaire de navigation nettoyé');
    }
}

// Instance singleton
const navigationManager = new NavigationManager();

export default navigationManager;
