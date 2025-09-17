/**
 * Gestion du champ d'étoiles animé
 */

import * as THREE from 'three';
import { SETTINGS, PerformanceUtils } from './settings.js';

class StarfieldManager {
    constructor() {
        this.starfield = null;
        this.particles = null;
        this.geometry = null;
        this.material = null;
        this.isInitialized = false;
        this.animationSpeed = 1.0;
        this.time = 0;
    }

    /**
     * Initialise le champ d'étoiles
     */
    init(scene) {
        if (this.isInitialized) {
            console.warn('Le champ d\'étoiles est déjà initialisé');
            return;
        }

        this.scene = scene;
        this.createStarfield();
        this.isInitialized = true;
        console.log('Champ d\'étoiles initialisé');
    }

    /**
     * Crée le champ d'étoiles
     */
    createStarfield() {
        // Obtenir la configuration de performance
        const perfConfig = PerformanceUtils.getPerformanceConfig();
        const starCount = perfConfig.STARFIELD_COUNT || SETTINGS.STARFIELD.COUNT;
        
        // Créer la géométrie des particules
        this.geometry = new THREE.BufferGeometry();
        
        // Positions des particules
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);
        const velocities = new Float32Array(starCount);
        
        // Générer les étoiles
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            
            // Position aléatoire dans une sphère
            const radius = Math.random() * SETTINGS.STARFIELD.DEPTH;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);
            
            // Couleur aléatoire (blanc avec des nuances)
            const colorVariation = 0.2 + Math.random() * 0.8;
            colors[i3] = colorVariation;
            colors[i3 + 1] = colorVariation;
            colors[i3 + 2] = colorVariation;
            
            // Taille aléatoire
            sizes[i] = Math.random() * SETTINGS.STARFIELD.SIZE + 0.1;
            
            // Vitesse de déplacement
            velocities[i] = Math.random() * 0.02 + 0.001;
        }
        
        // Configurer la géométrie
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        this.geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1));
        
        // Créer le matériau des particules
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                pixelRatio: { value: window.devicePixelRatio },
                fadeDistance: { value: SETTINGS.STARFIELD.FADE_DISTANCE }
            },
            vertexShader: `
                attribute float size;
                attribute float velocity;
                attribute vec3 color;
                
                uniform float time;
                uniform float pixelRatio;
                uniform float fadeDistance;
                
                varying vec3 vColor;
                varying float vAlpha;
                
                void main() {
                    vColor = color;
                    
                    // Animation de déplacement
                    vec3 pos = position;
                    pos.z += sin(time * velocity * 100.0 + position.x * 0.01) * 0.1;
                    pos.x += cos(time * velocity * 80.0 + position.y * 0.01) * 0.05;
                    
                    // Calcul de la distance pour l'effet de fondu
                    float distance = length(pos);
                    vAlpha = 1.0 - smoothstep(0.0, fadeDistance, distance);
                    
                    // Position finale
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_Position = projectionMatrix * mvPosition;
                    
                    // Taille de la particule
                    gl_PointSize = size * pixelRatio * (300.0 / -mvPosition.z);
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                varying float vAlpha;
                
                void main() {
                    // Forme circulaire pour les étoiles
                    vec2 center = gl_PointCoord - vec2(0.5);
                    float dist = length(center);
                    
                    if (dist > 0.5) {
                        discard;
                    }
                    
                    // Effet de brillance
                    float brightness = 1.0 - smoothstep(0.0, 0.5, dist);
                    brightness = pow(brightness, 2.0);
                    
                    gl_FragColor = vec4(vColor * brightness, vAlpha * brightness);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            vertexColors: true
        });
        
        // Créer le système de particules
        this.particles = new THREE.Points(this.geometry, this.material);
        this.particles.frustumCulled = false;
        
        // Ajouter à la scène
        this.scene.add(this.particles);
        
        // Créer des étoiles plus grandes et brillantes (étoiles principales)
        this.createBrightStars();
    }

    /**
     * Crée des étoiles plus grandes et brillantes
     */
    createBrightStars() {
        const brightStarCount = 50;
        const brightGeometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(brightStarCount * 3);
        const colors = new Float32Array(brightStarCount * 3);
        const sizes = new Float32Array(brightStarCount);
        
        for (let i = 0; i < brightStarCount; i++) {
            const i3 = i * 3;
            
            // Position plus proche de la caméra
            const radius = Math.random() * 30 + 10;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);
            
            // Couleurs plus vives
            const hue = Math.random() * 0.1 + 0.4; // Bleu-cyan
            const saturation = 0.3 + Math.random() * 0.4;
            const lightness = 0.7 + Math.random() * 0.3;
            
            const color = new THREE.Color().setHSL(hue, saturation, lightness);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            // Taille plus grande
            sizes[i] = (Math.random() * 2 + 1) * SETTINGS.STARFIELD.SIZE;
        }
        
        brightGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        brightGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        brightGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const brightMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                pixelRatio: { value: window.devicePixelRatio }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 color;
                
                uniform float time;
                uniform float pixelRatio;
                
                varying vec3 vColor;
                varying float vAlpha;
                
                void main() {
                    vColor = color;
                    
                    // Animation de scintillement
                    vec3 pos = position;
                    float twinkle = sin(time * 2.0 + position.x * 0.1) * 0.5 + 0.5;
                    vAlpha = twinkle;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_Position = projectionMatrix * mvPosition;
                    
                    gl_PointSize = size * pixelRatio * (400.0 / -mvPosition.z);
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                varying float vAlpha;
                
                void main() {
                    vec2 center = gl_PointCoord - vec2(0.5);
                    float dist = length(center);
                    
                    if (dist > 0.5) {
                        discard;
                    }
                    
                    // Effet de brillance plus prononcé
                    float brightness = 1.0 - smoothstep(0.0, 0.5, dist);
                    brightness = pow(brightness, 1.5);
                    
                    // Effet de halo
                    float halo = 1.0 - smoothstep(0.3, 0.5, dist);
                    halo *= 0.3;
                    
                    gl_FragColor = vec4(vColor * (brightness + halo), vAlpha * brightness);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            vertexColors: true
        });
        
        this.brightStars = new THREE.Points(brightGeometry, brightMaterial);
        this.brightStars.frustumCulled = false;
        this.scene.add(this.brightStars);
    }

    /**
     * Met à jour l'animation du champ d'étoiles
     */
    update(deltaTime) {
        if (!this.isInitialized || !this.material) return;
        
        this.time += deltaTime * this.animationSpeed;
        
        // Mise à jour des uniforms
        this.material.uniforms.time.value = this.time;
        
        if (this.brightStars && this.brightStars.material) {
            this.brightStars.material.uniforms.time.value = this.time;
        }
        
        // Animation de rotation lente
        if (this.particles) {
            this.particles.rotation.y += deltaTime * 0.0001;
        }
        
        if (this.brightStars) {
            this.brightStars.rotation.y += deltaTime * 0.0002;
        }
    }

    /**
     * Définit la vitesse d'animation
     */
    setAnimationSpeed(speed) {
        this.animationSpeed = Math.max(0, speed);
    }

    /**
     * Active/désactive le champ d'étoiles
     */
    setVisible(visible) {
        if (this.particles) {
            this.particles.visible = visible;
        }
        if (this.brightStars) {
            this.brightStars.visible = visible;
        }
    }

    /**
     * Met à jour la qualité du champ d'étoiles
     */
    updateQuality() {
        if (!this.isInitialized) return;
        
        const perfConfig = PerformanceUtils.getPerformanceConfig();
        const newStarCount = perfConfig.STARFIELD_COUNT || SETTINGS.STARFIELD.COUNT;
        
        // Recalculer le nombre d'étoiles si nécessaire
        const currentStarCount = this.geometry.attributes.position.count / 3;
        
        if (newStarCount !== currentStarCount) {
            this.recreateStarfield(newStarCount);
        }
    }

    /**
     * Recrée le champ d'étoiles avec un nouveau nombre de particules
     */
    recreateStarfield(starCount) {
        if (this.particles) {
            this.scene.remove(this.particles);
            this.particles.geometry.dispose();
            this.particles.material.dispose();
        }
        
        if (this.brightStars) {
            this.scene.remove(this.brightStars);
            this.brightStars.geometry.dispose();
            this.brightStars.material.dispose();
        }
        
        this.createStarfield();
    }

    /**
     * Obtient le nombre d'étoiles actuel
     */
    getStarCount() {
        if (!this.geometry) return 0;
        return this.geometry.attributes.position.count / 3;
    }

    /**
     * Obtient les statistiques de performance
     */
    getStats() {
        return {
            starCount: this.getStarCount(),
            brightStarCount: this.brightStars ? this.brightStars.geometry.attributes.position.count / 3 : 0,
            animationSpeed: this.animationSpeed,
            visible: this.particles ? this.particles.visible : false
        };
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        if (this.particles) {
            this.scene.remove(this.particles);
            this.particles.geometry.dispose();
            this.particles.material.dispose();
        }
        
        if (this.brightStars) {
            this.scene.remove(this.brightStars);
            this.brightStars.geometry.dispose();
            this.brightStars.material.dispose();
        }
        
        this.isInitialized = false;
        console.log('Champ d\'étoiles nettoyé');
    }
}

// Instance singleton
const starfieldManager = new StarfieldManager();

export default starfieldManager;
