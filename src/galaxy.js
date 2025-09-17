/**
 * Gestion de la galaxie et des systèmes solaires
 */

import * as THREE from 'three';
import { SETTINGS, PerformanceUtils } from './settings.js';

class GalaxyManager {
    constructor() {
        this.scene = null;
        this.systems = new Map();
        this.planets = new Map();
        this.orbits = new Map();
        this.raycaster = null;
        this.mouse = null;
        this.isInitialized = false;
        this.hoveredPlanet = null;
        this.selectedPlanet = null;
        
        // Callbacks
        this.onPlanetClick = null;
        this.onPlanetHover = null;
        this.onPlanetLeave = null;
    }

    /**
     * Initialise la galaxie
     */
    init(scene, camera) {
        if (this.isInitialized) {
            console.warn('La galaxie est déjà initialisée');
            return;
        }

        this.scene = scene;
        this.camera = camera;
        this.setupRaycaster();
        this.isInitialized = true;
        console.log('Galaxie initialisée');
    }

    /**
     * Configure le raycaster pour les interactions
     */
    setupRaycaster() {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        // Écouteurs d'événements pour les interactions
        window.addEventListener('mousemove', this.onMouseMove.bind(this));
        window.addEventListener('click', this.onMouseClick.bind(this));
    }

    /**
     * Crée un système solaire
     */
    createSystem(systemData) {
        const systemGroup = new THREE.Group();
        systemGroup.name = `system_${systemData.id}`;
        
        // Créer l'étoile centrale
        const star = this.createStar(systemData);
        systemGroup.add(star);
        
        // Créer les planètes
        const planets = [];
        systemData.planets.forEach((planetData, index) => {
            const planet = this.createPlanet(planetData, systemData, index);
            systemGroup.add(planet);
            planets.push(planet);
            
            // Créer l'orbite
            const orbit = this.createOrbit(planetData, systemData);
            systemGroup.add(orbit);
            
            // Stocker les références
            this.planets.set(planetData.id, {
                mesh: planet,
                data: planetData,
                system: systemData,
                orbit: orbit
            });
        });
        
        // Positionner le système
        const position = SETTINGS.GALAXY.STAR_POSITIONS[systemData.id];
        if (position) {
            systemGroup.position.set(position.x, position.y, position.z);
        }
        
        this.systems.set(systemData.id, {
            group: systemGroup,
            star: star,
            planets: planets,
            data: systemData
        });
        
        this.scene.add(systemGroup);
        return systemGroup;
    }

    /**
     * Crée une étoile (soleil)
     */
    createStar(systemData) {
        const geometry = new THREE.SphereGeometry(
            SETTINGS.GALAXY.STAR_RADIUS,
            SETTINGS.GALAXY.PLANET.SEGMENTS,
            SETTINGS.GALAXY.PLANET.SEGMENTS
        );
        
        const material = new THREE.MeshBasicMaterial({
            color: systemData.color,
            emissive: systemData.color,
            emissiveIntensity: 0.3
        });
        
        const star = new THREE.Mesh(geometry, material);
        star.name = `star_${systemData.id}`;
        star.userData = {
            type: 'star',
            systemId: systemData.id,
            systemData: systemData
        };
        
        return star;
    }

    /**
     * Crée une planète
     */
    createPlanet(planetData, systemData, index) {
        const perfConfig = PerformanceUtils.getPerformanceConfig();
        const segments = perfConfig.PLANET_SEGMENTS || SETTINGS.GALAXY.PLANET.SEGMENTS;
        
        // Déterminer le type de planète basé sur les données
        const planetType = this.determinePlanetType(planetData, systemData);
        
        const geometry = new THREE.SphereGeometry(
            planetData.radius,
            segments,
            segments
        );
        
        // Créer le matériau selon le type de planète
        const material = this.createPlanetMaterial(planetData, systemData, planetType);
        
        const planet = new THREE.Mesh(geometry, material);
        planet.name = `planet_${planetData.id}`;
        planet.userData = {
            type: 'planet',
            planetId: planetData.id,
            planetData: planetData,
            systemId: systemData.id,
            systemData: systemData,
            planetType: planetType,
            originalScale: 1.0
        };
        
        // Position sur l'orbite
        const angle = (index / systemData.planets.length) * Math.PI * 2;
        const x = Math.cos(angle) * planetData.orbit;
        const z = Math.sin(angle) * planetData.orbit;
        planet.position.set(x, 0, z);
        
        // Créer les détails de la planète
        this.addPlanetDetails(planet, planetData, systemData, planetType);
        
        // Créer un effet de halo pour le survol
        this.createPlanetHalo(planet, systemData.color);
        
        return planet;
    }

    /**
     * Crée l'effet de halo pour une planète
     */
    createPlanetHalo(planet, systemColor) {
        const haloGeometry = new THREE.SphereGeometry(
            planet.geometry.parameters.radius * 1.1,
            planet.geometry.parameters.widthSegments,
            planet.geometry.parameters.heightSegments
        );
        
        const haloMaterial = new THREE.MeshBasicMaterial({
            color: systemColor,
            transparent: true,
            opacity: 0,
            side: THREE.BackSide
        });
        
        const halo = new THREE.Mesh(haloGeometry, haloMaterial);
        halo.name = `halo_${planet.name}`;
        halo.visible = false;
        
        planet.add(halo);
        planet.userData.halo = halo;
    }

    /**
     * Crée une orbite
     */
    createOrbit(planetData, systemData) {
        const perfConfig = PerformanceUtils.getPerformanceConfig();
        const segments = perfConfig.ORBIT_SEGMENTS || SETTINGS.GALAXY.ORBIT.LINE_SEGMENTS;
        
        const geometry = new THREE.BufferGeometry();
        const points = [];
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const x = Math.cos(angle) * planetData.orbit;
            const z = Math.sin(angle) * planetData.orbit;
            points.push(new THREE.Vector3(x, 0, z));
        }
        
        geometry.setFromPoints(points);
        
        const material = new THREE.LineBasicMaterial({
            color: systemData.color,
            transparent: true,
            opacity: SETTINGS.GALAXY.ORBIT.LINE_WIDTH / 10,
            linewidth: SETTINGS.GALAXY.ORBIT.LINE_WIDTH
        });
        
        const orbit = new THREE.Line(geometry, material);
        orbit.name = `orbit_${planetData.id}`;
        orbit.userData = {
            type: 'orbit',
            planetId: planetData.id,
            systemId: systemData.id
        };
        
        this.orbits.set(planetData.id, orbit);
        return orbit;
    }

    /**
     * Obtient la couleur d'une planète
     */
    getPlanetColor(planetData, systemData) {
        // Utiliser la couleur du système avec des variations
        const baseColor = new THREE.Color(systemData.color);
        
        // Ajouter des variations aléatoires
        const hue = baseColor.getHSL({ h: 0, s: 0, l: 0 }).h;
        const saturation = Math.max(0.3, Math.random() * 0.7);
        const lightness = 0.4 + Math.random() * 0.4;
        
        return new THREE.Color().setHSL(hue, saturation, lightness);
    }

    /**
     * Met à jour l'animation de la galaxie
     */
    update(deltaTime) {
        if (!this.isInitialized) return;
        
        const perfConfig = PerformanceUtils.getPerformanceConfig();
        const speedMultiplier = perfConfig.ANIMATION_SPEED_MULTIPLIER || 1.0;
        
        // Animer les planètes
        this.planets.forEach((planetInfo) => {
            const planet = planetInfo.mesh;
            const planetData = planetInfo.data;
            
            // Rotation de la planète
            planet.rotation.y += deltaTime * SETTINGS.GALAXY.ANIMATION.ROTATION_SPEED * speedMultiplier;
            
            // Orbite de la planète
            const orbitSpeed = SETTINGS.GALAXY.ANIMATION.ORBIT_SPEED * speedMultiplier;
            const currentAngle = Math.atan2(planet.position.z, planet.position.x);
            const newAngle = currentAngle + orbitSpeed;
            
            planet.position.x = Math.cos(newAngle) * planetData.orbit;
            planet.position.z = Math.sin(newAngle) * planetData.orbit;
        });
        
        // Animer les étoiles
        this.systems.forEach((systemInfo) => {
            const star = systemInfo.star;
            star.rotation.y += deltaTime * SETTINGS.GALAXY.ANIMATION.ROTATION_SPEED * speedMultiplier * 0.5;
        });
    }

    /**
     * Gère le mouvement de la souris
     */
    onMouseMove(event) {
        if (!this.raycaster || !this.camera) return;
        
        // Calculer la position de la souris normalisée
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Mettre à jour le raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Intersections avec les planètes
        const planetMeshes = Array.from(this.planets.values()).map(info => info.mesh);
        const intersects = this.raycaster.intersectObjects(planetMeshes);
        
        if (intersects.length > 0) {
            const planet = intersects[0].object;
            this.handlePlanetHover(planet);
        } else {
            this.handlePlanetLeave();
        }
    }

    /**
     * Gère le clic de la souris
     */
    onMouseClick(event) {
        if (!this.raycaster || !this.camera) return;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        const planetMeshes = Array.from(this.planets.values()).map(info => info.mesh);
        const intersects = this.raycaster.intersectObjects(planetMeshes);
        
        if (intersects.length > 0) {
            const planet = intersects[0].object;
            this.handlePlanetClick(planet);
        }
    }

    /**
     * Gère le survol d'une planète
     */
    handlePlanetHover(planet) {
        if (this.hoveredPlanet === planet) return;
        
        // Quitter la planète précédente
        if (this.hoveredPlanet) {
            this.handlePlanetLeave();
        }
        
        this.hoveredPlanet = planet;
        
        // Effet de survol
        planet.scale.setScalar(SETTINGS.GALAXY.ANIMATION.HOVER_SCALE);
        
        // Afficher le halo
        if (planet.userData.halo) {
            planet.userData.halo.visible = true;
            planet.userData.halo.material.opacity = SETTINGS.GALAXY.ANIMATION.HOVER_GLOW_INTENSITY;
        }
        
        // Changer le curseur
        document.body.style.cursor = 'pointer';
        
        // Callback
        if (this.onPlanetHover) {
            this.onPlanetHover(planet.userData.planetData, planet.userData.systemData);
        }
    }

    /**
     * Gère la sortie du survol d'une planète
     */
    handlePlanetLeave() {
        if (!this.hoveredPlanet) return;
        
        const planet = this.hoveredPlanet;
        
        // Restaurer l'échelle
        planet.scale.setScalar(1.0);
        
        // Masquer le halo
        if (planet.userData.halo) {
            planet.userData.halo.visible = false;
            planet.userData.halo.material.opacity = 0;
        }
        
        // Restaurer le curseur
        document.body.style.cursor = 'default';
        
        // Callback
        if (this.onPlanetLeave) {
            this.onPlanetLeave(planet.userData.planetData, planet.userData.systemData);
        }
        
        this.hoveredPlanet = null;
    }

    /**
     * Gère le clic sur une planète
     */
    handlePlanetClick(planet) {
        this.selectedPlanet = planet;
        
        // Callback
        if (this.onPlanetClick) {
            this.onPlanetClick(planet.userData.planetData, planet.userData.systemData);
        }
    }

    /**
     * Obtient une planète par son ID
     */
    getPlanetById(planetId) {
        return this.planets.get(planetId);
    }

    /**
     * Obtient un système par son ID
     */
    getSystemById(systemId) {
        return this.systems.get(systemId);
    }

    /**
     * Obtient toutes les planètes
     */
    getAllPlanets() {
        return Array.from(this.planets.values());
    }

    /**
     * Obtient tous les systèmes
     */
    getAllSystems() {
        return Array.from(this.systems.values());
    }

    /**
     * Définit les callbacks
     */
    setCallbacks(callbacks) {
        this.onPlanetClick = callbacks.onPlanetClick;
        this.onPlanetHover = callbacks.onPlanetHover;
        this.onPlanetLeave = callbacks.onPlanetLeave;
    }

    /**
     * Met à jour la qualité de la galaxie
     */
    updateQuality() {
        // Cette méthode peut être étendue pour ajuster la qualité
        // en fonction des performances
        console.log('Qualité de la galaxie mise à jour');
    }

    /**
     * Nettoie les ressources
     */
    dispose() {
        // Nettoyer les planètes
        this.planets.forEach((planetInfo) => {
            planetInfo.mesh.geometry.dispose();
            planetInfo.mesh.material.dispose();
            if (planetInfo.orbit) {
                planetInfo.orbit.geometry.dispose();
                planetInfo.orbit.material.dispose();
            }
        });
        
        // Nettoyer les systèmes
        this.systems.forEach((systemInfo) => {
            systemInfo.star.geometry.dispose();
            systemInfo.star.material.dispose();
        });
        
        // Supprimer de la scène
        this.systems.forEach((systemInfo) => {
            this.scene.remove(systemInfo.group);
        });
        
        // Nettoyer les écouteurs
        window.removeEventListener('mousemove', this.onMouseMove);
        window.removeEventListener('click', this.onMouseClick);
        
        this.systems.clear();
        this.planets.clear();
        this.orbits.clear();
        
        this.isInitialized = false;
        console.log('Galaxie nettoyée');
    }
}

// Instance singleton
const galaxyManager = new GalaxyManager();

export default galaxyManager;
