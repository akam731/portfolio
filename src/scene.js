/**
 * Configuration et gestion de la scène Three.js
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SETTINGS } from './settings.js';

class SceneManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.lights = {};
        this.canvas = null;
        this.animationId = null;
        this.isInitialized = false;
        
        // Callbacks pour les événements
        this.onResize = this.onResize.bind(this);
        this.animate = this.animate.bind(this);
    }

    /**
     * Initialise la scène Three.js
     */
    init() {
        if (this.isInitialized) {
            console.warn('La scène est déjà initialisée');
            return;
        }

        this.createCanvas();
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createLights();
        this.createControls();
        this.setupEventListeners();
        
        this.isInitialized = true;
        console.log('Scène Three.js initialisée');
    }

    /**
     * Crée le canvas
     */
    createCanvas() {
        this.canvas = document.getElementById('three-canvas');
        if (!this.canvas) {
            throw new Error('Canvas Three.js non trouvé');
        }
    }

    /**
     * Crée la scène
     */
    createScene() {
        this.scene = new THREE.Scene();
        
        // Configuration du fond avec gradient
        this.scene.background = new THREE.Color(SETTINGS.COLORS.BACKGROUND.PRIMARY);
        
        // Ajout d'un gradient de fond plus sophistiqué
        this.createBackgroundGradient();
        
        // Configuration du brouillard pour l'effet de profondeur
        this.scene.fog = new THREE.Fog(
            SETTINGS.COLORS.BACKGROUND.PRIMARY,
            20,
            100
        );
    }

    /**
     * Crée un gradient de fond plus sophistiqué
     */
    createBackgroundGradient() {
        const geometry = new THREE.SphereGeometry(200, 32, 32);
        const material = new THREE.ShaderMaterial({
            uniforms: {
                color1: { value: new THREE.Color(SETTINGS.COLORS.BACKGROUND.PRIMARY) },
                color2: { value: new THREE.Color(SETTINGS.COLORS.BACKGROUND.SECONDARY) },
                time: { value: 0 }
            },
            vertexShader: `
                varying vec3 vPosition;
                void main() {
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 color1;
                uniform vec3 color2;
                uniform float time;
                varying vec3 vPosition;
                
                void main() {
                    float mixFactor = (vPosition.y + 1.0) * 0.5;
                    mixFactor += sin(time * 0.1 + vPosition.x * 0.1) * 0.1;
                    vec3 color = mix(color1, color2, mixFactor);
                    gl_FragColor = vec4(color, 1.0);
                }
            `,
            side: THREE.BackSide
        });
        
        const backgroundSphere = new THREE.Mesh(geometry, material);
        this.scene.add(backgroundSphere);
        
        // Animation du gradient
        this.backgroundMaterial = material;
    }

    /**
     * Crée la caméra
     */
    createCamera() {
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(
            SETTINGS.SCENE.FOV,
            aspect,
            SETTINGS.SCENE.NEAR,
            SETTINGS.SCENE.FAR
        );
        
        // Position initiale de la caméra
        this.camera.position.set(
            SETTINGS.SCENE.INITIAL_CAMERA_POSITION.x,
            SETTINGS.SCENE.INITIAL_CAMERA_POSITION.y,
            SETTINGS.SCENE.INITIAL_CAMERA_POSITION.z
        );
        
        this.camera.lookAt(
            SETTINGS.SCENE.INITIAL_CAMERA_LOOK_AT.x,
            SETTINGS.SCENE.INITIAL_CAMERA_LOOK_AT.y,
            SETTINGS.SCENE.INITIAL_CAMERA_LOOK_AT.z
        );
    }

    /**
     * Crée le renderer
     */
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance'
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Configuration du renderer
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        
        // Configuration des performances
        this.renderer.sortObjects = true;
        this.renderer.autoClear = true;
    }

    /**
     * Crée les lumières
     */
    createLights() {
        // Lumière ambiante
        this.lights.ambient = new THREE.AmbientLight(
            SETTINGS.LIGHTING.AMBIENT.COLOR,
            SETTINGS.LIGHTING.AMBIENT.INTENSITY
        );
        this.scene.add(this.lights.ambient);
        
        // Lumière directionnelle principale
        this.lights.directional = new THREE.DirectionalLight(
            SETTINGS.LIGHTING.DIRECTIONAL.COLOR,
            SETTINGS.LIGHTING.DIRECTIONAL.INTENSITY
        );
        this.lights.directional.position.set(
            SETTINGS.LIGHTING.DIRECTIONAL.POSITION.x,
            SETTINGS.LIGHTING.DIRECTIONAL.POSITION.y,
            SETTINGS.LIGHTING.DIRECTIONAL.POSITION.z
        );
        this.lights.directional.castShadow = true;
        this.lights.directional.shadow.mapSize.width = 2048;
        this.lights.directional.shadow.mapSize.height = 2048;
        this.lights.directional.shadow.camera.near = 0.5;
        this.lights.directional.shadow.camera.far = 50;
        this.scene.add(this.lights.directional);
        
        // Lumière ponctuelle pour l'éclairage général
        this.lights.point = new THREE.PointLight(
            SETTINGS.LIGHTING.POINT.COLOR,
            SETTINGS.LIGHTING.POINT.INTENSITY,
            SETTINGS.LIGHTING.POINT.DISTANCE,
            SETTINGS.LIGHTING.POINT.DECAY
        );
        this.lights.point.position.set(0, 10, 0);
        this.scene.add(this.lights.point);
        
        // Lumières colorées pour chaque système
        this.createSystemLights();
    }

    /**
     * Crée les lumières colorées pour chaque système
     */
    createSystemLights() {
        const systemPositions = SETTINGS.GALAXY.STAR_POSITIONS;
        
        Object.entries(systemPositions).forEach(([systemId, position]) => {
            const systemColor = this.getSystemColor(systemId);
            const light = new THREE.PointLight(systemColor, 0.3, 15, 2);
            light.position.set(position.x, position.y, position.z);
            this.scene.add(light);
            this.lights[`system_${systemId}`] = light;
        });
    }

    /**
     * Obtient la couleur d'un système
     */
    getSystemColor(systemId) {
        const colorMap = {
            'projects': SETTINGS.COLORS.SYSTEMS.PROJECTS,
            'experience': SETTINGS.COLORS.SYSTEMS.EXPERIENCE,
            'education': SETTINGS.COLORS.SYSTEMS.EDUCATION
        };
        return new THREE.Color(colorMap[systemId] || SETTINGS.COLORS.SYSTEMS.PROJECTS);
    }

    /**
     * Crée les contrôles OrbitControls
     */
    createControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        
        // Configuration des contrôles
        this.controls.enableDamping = SETTINGS.CAMERA.ORBIT.ENABLE_DAMPING;
        this.controls.dampingFactor = SETTINGS.CAMERA.ORBIT.DAMPING_FACTOR;
        this.controls.enableZoom = SETTINGS.CAMERA.ORBIT.ENABLE_ZOOM;
        this.controls.zoomSpeed = SETTINGS.CAMERA.ORBIT.ZOOM_SPEED;
        this.controls.enablePan = SETTINGS.CAMERA.ORBIT.ENABLE_PAN;
        this.controls.panSpeed = SETTINGS.CAMERA.ORBIT.PAN_SPEED;
        this.controls.enableRotate = SETTINGS.CAMERA.ORBIT.ENABLE_ROTATE;
        this.controls.rotateSpeed = SETTINGS.CAMERA.ORBIT.ROTATE_SPEED;
        this.controls.minDistance = SETTINGS.CAMERA.ORBIT.MIN_DISTANCE;
        this.controls.maxDistance = SETTINGS.CAMERA.ORBIT.MAX_DISTANCE;
        
        // Limites de rotation verticale
        this.controls.minPolarAngle = Math.PI * 0.1;
        this.controls.maxPolarAngle = Math.PI * 0.9;
        
        // Cible initiale
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        window.addEventListener('resize', this.onResize, false);
        
        // Gestion des performances
        this.setupPerformanceMonitoring();
    }

    /**
     * Configure le monitoring des performances
     */
    setupPerformanceMonitoring() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const monitorPerformance = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                
                // Ajuster la qualité si les FPS sont trop bas
                if (fps < 30 && this.renderer.getPixelRatio() > 1) {
                    this.renderer.setPixelRatio(1);
                    console.log('Qualité réduite pour améliorer les performances');
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(monitorPerformance);
        };
        
        monitorPerformance();
    }

    /**
     * Gère le redimensionnement de la fenêtre
     */
    onResize() {
        if (!this.camera || !this.renderer) return;
        
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        // Mise à jour de la caméra
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        // Mise à jour du renderer
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Mise à jour des contrôles
        if (this.controls) {
            this.controls.handleResize();
        }
    }

    /**
     * Démarre la boucle d'animation
     */
    startAnimation() {
        if (this.animationId) {
            console.warn('L\'animation est déjà en cours');
            return;
        }
        
        this.animate();
    }

    /**
     * Arrête la boucle d'animation
     */
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * Boucle d'animation principale
     */
    animate() {
        this.animationId = requestAnimationFrame(this.animate);
        
        // Mise à jour des contrôles
        if (this.controls) {
            this.controls.update();
        }
        
        // Animation du gradient de fond
        if (this.backgroundMaterial) {
            this.backgroundMaterial.uniforms.time.value = performance.now() * 0.001;
        }
        
        // Rendu de la scène
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Obtient la scène
     */
    getScene() {
        return this.scene;
    }

    /**
     * Obtient la caméra
     */
    getCamera() {
        return this.camera;
    }

    /**
     * Obtient le renderer
     */
    getRenderer() {
        return this.renderer;
    }

    /**
     * Obtient les contrôles
     */
    getControls() {
        return this.controls;
    }

    /**
     * Obtient le canvas
     */
    getCanvas() {
        return this.canvas;
    }

    /**
     * Met à jour la qualité du rendu
     */
    setQuality(quality) {
        if (!this.renderer) return;
        
        switch (quality) {
            case 'low':
                this.renderer.setPixelRatio(1);
                this.renderer.shadowMap.enabled = false;
                break;
            case 'medium':
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
                this.renderer.shadowMap.enabled = true;
                break;
            case 'high':
                this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                this.renderer.shadowMap.enabled = true;
                break;
        }
    }

    /**
     * Active/désactive les effets visuels
     */
    setEffectsEnabled(enabled) {
        if (!this.renderer) return;
        
        this.renderer.shadowMap.enabled = enabled;
        
        // Ajuster la qualité en fonction des effets
        if (enabled) {
            this.setQuality('high');
        } else {
            this.setQuality('low');
        }
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        this.stopAnimation();
        
        if (this.controls) {
            this.controls.dispose();
        }
        
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        window.removeEventListener('resize', this.onResize);
        
        this.isInitialized = false;
        console.log('Scène Three.js nettoyée');
    }
}

// Instance singleton
const sceneManager = new SceneManager();

export default sceneManager;
