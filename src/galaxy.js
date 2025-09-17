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
        const segments = Math.max(8, perfConfig.PLANET_SEGMENTS || SETTINGS.GALAXY.PLANET.SEGMENTS);
        
        // Déterminer le type de planète basé sur les données
        const planetType = this.determinePlanetType(planetData, systemData);
        
        // Créer une géométrie sphérique parfaite
        const geometry = new THREE.SphereGeometry(
            planetData.radius,
            segments,
            segments
        );
        
        // S'assurer que la géométrie est bien sphérique
        geometry.computeBoundingSphere();
        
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
        
        // S'assurer que la planète est parfaitement ronde
        planet.scale.set(1, 1, 1);
        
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
     * Détermine le type de planète basé sur les données
     */
    determinePlanetType(planetData, systemData) {
        // Types de planètes basés sur le système et les technologies
        const techTypes = {
            'projects': ['terrestrial', 'ocean', 'forest', 'desert'],
            'experience': ['gas_giant', 'volcanic', 'crystal', 'metallic'],
            'education': ['ice', 'arctic', 'moon', 'asteroid']
        };
        
        const systemTypes = techTypes[systemData.id] || ['terrestrial'];
        const randomType = systemTypes[Math.floor(Math.random() * systemTypes.length)];
        
        // Types spéciaux basés sur les technologies
        if (planetData.tech) {
            if (planetData.tech.some(tech => ['React', 'Vue', 'Angular'].includes(tech))) {
                return 'crystal';
            }
            if (planetData.tech.some(tech => ['Python', 'Java', 'C++'].includes(tech))) {
                return 'volcanic';
            }
            if (planetData.tech.some(tech => ['CSS', 'Sass', 'Tailwind'].includes(tech))) {
                return 'ocean';
            }
            if (planetData.tech.some(tech => ['Node.js', 'Express', 'Django'].includes(tech))) {
                return 'forest';
            }
        }
        
        return randomType;
    }

    /**
     * Crée le matériau d'une planète selon son type
     */
    createPlanetMaterial(planetData, systemData, planetType) {
        const baseColor = new THREE.Color(systemData.color);
        
        switch (planetType) {
            case 'terrestrial':
                return this.createTerrestrialMaterial(planetData, baseColor);
            case 'ocean':
                return this.createOceanMaterial(planetData, baseColor);
            case 'forest':
                return this.createForestMaterial(planetData, baseColor);
            case 'desert':
                return this.createDesertMaterial(planetData, baseColor);
            case 'gas_giant':
                return this.createGasGiantMaterial(planetData, baseColor);
            case 'volcanic':
                return this.createVolcanicMaterial(planetData, baseColor);
            case 'crystal':
                return this.createCrystalMaterial(planetData, baseColor);
            case 'metallic':
                return this.createMetallicMaterial(planetData, baseColor);
            case 'ice':
                return this.createIceMaterial(planetData, baseColor);
            case 'arctic':
                return this.createArcticMaterial(planetData, baseColor);
            case 'moon':
                return this.createMoonMaterial(planetData, baseColor);
            case 'asteroid':
                return this.createAsteroidMaterial(planetData, baseColor);
            default:
                return this.createTerrestrialMaterial(planetData, baseColor);
        }
    }

    /**
     * Matériau terrestre avec continents
     */
    createTerrestrialMaterial(planetData, baseColor) {
        const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color(0.2, 0.6, 0.3),
            shininess: 30,
            specular: new THREE.Color(0.1, 0.1, 0.1)
        });
        
        // Ajouter l'uniforme time
        material.uniforms = {
            time: { value: 0 }
        };
        
        // Ajouter des variations de couleur pour simuler les continents
        material.onBeforeCompile = (shader) => {
            shader.uniforms.time = material.uniforms.time;
            
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                // Créer des continents avec du bruit plus doux
                vec2 uv = vUv;
                float noise1 = sin(uv.x * 12.0) * sin(uv.y * 8.0);
                float noise2 = sin(uv.x * 24.0) * sin(uv.y * 16.0) * 0.5;
                float noise3 = sin(uv.x * 48.0) * sin(uv.y * 32.0) * 0.25;
                float noise = noise1 + noise2 + noise3;
                
                // Couleurs des continents plus naturelles
                vec3 forestColor = vec3(0.15, 0.5, 0.2);
                vec3 grassColor = vec3(0.3, 0.7, 0.3);
                vec3 mountainColor = vec3(0.4, 0.3, 0.2);
                
                // Couleurs des océans
                vec3 deepOcean = vec3(0.05, 0.2, 0.6);
                vec3 shallowOcean = vec3(0.1, 0.4, 0.8);
                
                // Mélanger les couleurs
                float continentMask = smoothstep(0.2, 0.6, noise);
                vec3 landColor = mix(forestColor, grassColor, noise * 0.5 + 0.5);
                landColor = mix(landColor, mountainColor, step(0.8, noise) * 0.3);
                
                vec3 oceanColor = mix(deepOcean, shallowOcean, noise * 0.3 + 0.7);
                
                diffuseColor.rgb = mix(oceanColor, landColor, continentMask);
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau océanique
     */
    createOceanMaterial(planetData, baseColor) {
        const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color(0.1, 0.4, 0.8),
            shininess: 100,
            specular: new THREE.Color(0.2, 0.3, 0.5)
        });
        
        // Ajouter l'uniforme time
        material.uniforms = {
            time: { value: 0 }
        };
        
        material.onBeforeCompile = (shader) => {
            shader.uniforms.time = material.uniforms.time;
            
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float wave1 = sin(uv.x * 20.0 + time * 1.5) * sin(uv.y * 15.0 + time * 1.2);
                float wave2 = sin(uv.x * 40.0 + time * 2.5) * sin(uv.y * 30.0 + time * 2.0) * 0.5;
                float wave = wave1 + wave2;
                
                // Couleurs de l'océan plus réalistes
                vec3 deepOcean = vec3(0.02, 0.15, 0.4);
                vec3 shallowOcean = vec3(0.1, 0.5, 0.8);
                vec3 foam = vec3(0.9, 0.95, 1.0);
                
                float depth = wave * 0.3 + 0.7;
                vec3 oceanColor = mix(deepOcean, shallowOcean, depth);
                
                // Ajouter de l'écume sur les crêtes
                float foamMask = smoothstep(0.6, 0.9, wave);
                oceanColor = mix(oceanColor, foam, foamMask * 0.4);
                
                diffuseColor.rgb = oceanColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau forestier
     */
    createForestMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.2, 0.7, 0.3),
            roughness: 0.9,
            metalness: 0.0
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float forestNoise = sin(uv.x * 25.0) * sin(uv.y * 18.0) + 
                                   sin(uv.x * 40.0) * sin(uv.y * 30.0) * 0.5;
                
                // Différents types de végétation
                vec3 deepForest = vec3(0.1, 0.4, 0.2);
                vec3 lightForest = vec3(0.3, 0.7, 0.4);
                vec3 grass = vec3(0.4, 0.8, 0.5);
                vec3 soil = vec3(0.6, 0.4, 0.2);
                
                float vegetationMask = step(0.2, forestNoise);
                vec3 forestColor = mix(soil, lightForest, vegetationMask);
                
                // Ajouter des variations
                float variation = sin(uv.x * 50.0) * sin(uv.y * 35.0);
                forestColor = mix(forestColor, deepForest, variation * 0.3 + 0.3);
                
                diffuseColor.rgb = forestColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau désertique
     */
    createDesertMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.8, 0.6, 0.3),
            roughness: 0.9,
            metalness: 0.0
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float sandNoise = sin(uv.x * 35.0) * sin(uv.y * 25.0) + 
                                 sin(uv.x * 60.0) * sin(uv.y * 45.0) * 0.3;
                
                // Couleurs du désert
                vec3 sand = vec3(0.9, 0.8, 0.6);
                vec3 dune = vec3(0.7, 0.5, 0.3);
                vec3 rock = vec3(0.4, 0.3, 0.2);
                
                float duneMask = step(0.4, sandNoise);
                vec3 desertColor = mix(sand, dune, duneMask);
                
                // Ajouter des rochers
                float rockMask = step(0.8, sandNoise);
                desertColor = mix(desertColor, rock, rockMask * 0.2);
                
                diffuseColor.rgb = desertColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau géant gazeux
     */
    createGasGiantMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: baseColor,
            roughness: 0.3,
            metalness: 0.1
        });
        
        // Ajouter l'uniforme time
        material.uniforms = {
            time: { value: 0 }
        };
        
        material.onBeforeCompile = (shader) => {
            shader.uniforms.time = material.uniforms.time;
            
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float bands = sin(uv.y * 15.0 + time * 0.5) * 0.5 + 0.5;
                float turbulence = sin(uv.x * 20.0 + time * 1.0) * sin(uv.y * 25.0 + time * 0.8);
                
                // Bandes de gaz colorées
                vec3 band1 = vec3(0.8, 0.4, 0.2);  // Orange
                vec3 band2 = vec3(0.6, 0.3, 0.1);  // Marron
                vec3 band3 = vec3(0.4, 0.2, 0.1);  // Rouge foncé
                
                vec3 gasColor = mix(band1, band2, bands);
                gasColor = mix(gasColor, band3, turbulence * 0.3 + 0.3);
                
                // Ajouter de la turbulence
                float storm = sin(uv.x * 40.0 + time * 2.0) * sin(uv.y * 30.0 + time * 1.5);
                gasColor = mix(gasColor, vec3(0.2, 0.1, 0.05), step(0.7, storm) * 0.4);
                
                diffuseColor.rgb = gasColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau volcanique
     */
    createVolcanicMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.8, 0.3, 0.1),
            roughness: 0.7,
            metalness: 0.3
        });
        
        // Ajouter l'uniforme time
        material.uniforms = {
            time: { value: 0 }
        };
        
        material.onBeforeCompile = (shader) => {
            shader.uniforms.time = material.uniforms.time;
            
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float lava = sin(uv.x * 30.0 + time * 3.0) * sin(uv.y * 20.0 + time * 2.0);
                float rock = sin(uv.x * 50.0) * sin(uv.y * 40.0);
                
                // Couleurs volcaniques
                vec3 lavaColor = vec3(1.0, 0.3, 0.1);
                vec3 rockColor = vec3(0.3, 0.2, 0.1);
                vec3 ashColor = vec3(0.2, 0.2, 0.2);
                
                float lavaMask = step(0.6, lava);
                vec3 volcanicColor = mix(rockColor, lavaColor, lavaMask);
                
                // Ajouter de la cendre
                float ashMask = step(0.8, rock);
                volcanicColor = mix(volcanicColor, ashColor, ashMask * 0.3);
                
                diffuseColor.rgb = volcanicColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau cristallin
     */
    createCrystalMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: baseColor,
            roughness: 0.1,
            metalness: 0.8,
            transparent: true,
            opacity: 0.9
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float crystal = sin(uv.x * 40.0) * sin(uv.y * 30.0) + 
                               sin(uv.x * 60.0) * sin(uv.y * 45.0) * 0.5;
                
                // Couleurs cristallines
                vec3 crystalColor = vec3(0.3, 0.6, 1.0);
                vec3 prismColor = vec3(0.8, 0.4, 1.0);
                vec3 coreColor = vec3(0.1, 0.3, 0.8);
                
                float prismMask = step(0.5, crystal);
                vec3 finalColor = mix(coreColor, crystalColor, prismMask);
                finalColor = mix(finalColor, prismColor, step(0.8, crystal) * 0.5);
                
                diffuseColor.rgb = finalColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau métallique
     */
    createMetallicMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.6, 0.6, 0.7),
            roughness: 0.2,
            metalness: 0.9
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float metal = sin(uv.x * 25.0) * sin(uv.y * 20.0);
                
                // Couleurs métalliques
                vec3 steel = vec3(0.5, 0.5, 0.6);
                vec3 chrome = vec3(0.7, 0.7, 0.8);
                vec3 rust = vec3(0.6, 0.3, 0.1);
                
                float rustMask = step(0.7, metal);
                vec3 metallicColor = mix(steel, chrome, metal * 0.5 + 0.5);
                metallicColor = mix(metallicColor, rust, rustMask * 0.3);
                
                diffuseColor.rgb = metallicColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau glacé
     */
    createIceMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.7, 0.9, 1.0),
            roughness: 0.1,
            metalness: 0.0
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float ice = sin(uv.x * 35.0) * sin(uv.y * 25.0);
                
                // Couleurs glacées
                vec3 iceColor = vec3(0.8, 0.9, 1.0);
                vec3 snowColor = vec3(0.9, 0.95, 1.0);
                vec3 frostColor = vec3(0.6, 0.8, 1.0);
                
                float snowMask = step(0.6, ice);
                vec3 frozenColor = mix(iceColor, snowColor, snowMask);
                frozenColor = mix(frozenColor, frostColor, step(0.3, ice) * 0.4);
                
                diffuseColor.rgb = frozenColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau arctique
     */
    createArcticMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.8, 0.9, 1.0),
            roughness: 0.2,
            metalness: 0.1
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float arctic = sin(uv.x * 30.0) * sin(uv.y * 22.0);
                
                // Couleurs arctiques
                vec3 snow = vec3(0.95, 0.98, 1.0);
                vec3 ice = vec3(0.7, 0.9, 1.0);
                vec3 water = vec3(0.3, 0.6, 0.9);
                
                float waterMask = step(0.4, arctic);
                vec3 arcticColor = mix(water, ice, waterMask);
                arcticColor = mix(arcticColor, snow, step(0.7, arctic) * 0.6);
                
                diffuseColor.rgb = arcticColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau lunaire
     */
    createMoonMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.6, 0.6, 0.6),
            roughness: 0.9,
            metalness: 0.1
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float craters = sin(uv.x * 40.0) * sin(uv.y * 35.0) + 
                               sin(uv.x * 60.0) * sin(uv.y * 50.0) * 0.5;
                
                // Couleurs lunaires
                vec3 moonGray = vec3(0.6, 0.6, 0.6);
                vec3 craterDark = vec3(0.3, 0.3, 0.3);
                vec3 moonLight = vec3(0.8, 0.8, 0.8);
                
                float craterMask = step(0.7, craters);
                vec3 moonColor = mix(moonGray, craterDark, craterMask * 0.3);
                moonColor = mix(moonColor, moonLight, step(0.3, craters) * 0.2);
                
                diffuseColor.rgb = moonColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Matériau astéroïde
     */
    createAsteroidMaterial(planetData, baseColor) {
        const material = new THREE.MeshLambertMaterial({
            color: new THREE.Color(0.4, 0.3, 0.2),
            roughness: 0.95,
            metalness: 0.05
        });
        
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                
                vec2 uv = vUv;
                float asteroid = sin(uv.x * 50.0) * sin(uv.y * 40.0) + 
                                sin(uv.x * 80.0) * sin(uv.y * 60.0) * 0.3;
                
                // Couleurs d'astéroïde
                vec3 rock = vec3(0.4, 0.3, 0.2);
                vec3 dust = vec3(0.6, 0.5, 0.4);
                vec3 metal = vec3(0.3, 0.3, 0.3);
                
                float metalMask = step(0.8, asteroid);
                vec3 asteroidColor = mix(rock, dust, asteroid * 0.5 + 0.5);
                asteroidColor = mix(asteroidColor, metal, metalMask * 0.2);
                
                diffuseColor.rgb = asteroidColor;
                `
            );
        };
        
        return material;
    }

    /**
     * Ajoute les détails visuels à une planète
     */
    addPlanetDetails(planet, planetData, systemData, planetType) {
        // Ajouter des anneaux pour certaines planètes
        if (this.shouldHaveRings(planetType, planetData)) {
            this.addPlanetRings(planet, planetData, systemData);
        }
        
        // Ajouter une atmosphère pour les planètes gazeuses
        if (this.shouldHaveAtmosphere(planetType)) {
            this.addPlanetAtmosphere(planet, planetData, systemData);
        }
        
        // Ajouter des nuages pour les planètes terrestres
        if (this.shouldHaveClouds(planetType)) {
            this.addPlanetClouds(planet, planetData, systemData);
        }
    }

    /**
     * Détermine si une planète doit avoir des anneaux
     */
    shouldHaveRings(planetType, planetData) {
        const ringTypes = ['gas_giant', 'crystal', 'metallic'];
        return ringTypes.includes(planetType) || Math.random() < 0.3;
    }

    /**
     * Détermine si une planète doit avoir une atmosphère
     */
    shouldHaveAtmosphere(planetType) {
        const atmosphereTypes = ['gas_giant', 'terrestrial', 'ocean', 'forest'];
        return atmosphereTypes.includes(planetType);
    }

    /**
     * Détermine si une planète doit avoir des nuages
     */
    shouldHaveClouds(planetType) {
        const cloudTypes = ['terrestrial', 'ocean', 'forest'];
        return cloudTypes.includes(planetType);
    }

    /**
     * Ajoute des anneaux à une planète
     */
    addPlanetRings(planet, planetData, systemData) {
        const ringGeometry = new THREE.RingGeometry(
            planetData.radius * 1.5,
            planetData.radius * 2.5,
            32
        );
        
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: systemData.color,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        
        const rings = new THREE.Mesh(ringGeometry, ringMaterial);
        rings.rotation.x = Math.PI / 2;
        rings.name = `rings_${planetData.id}`;
        
        planet.add(rings);
        planet.userData.rings = rings;
    }

    /**
     * Ajoute une atmosphère à une planète
     */
    addPlanetAtmosphere(planet, planetData, systemData) {
        const atmosphereGeometry = new THREE.SphereGeometry(
            planetData.radius * 1.1,
            planet.geometry.parameters.widthSegments,
            planet.geometry.parameters.heightSegments
        );
        
        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: systemData.color,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        atmosphere.name = `atmosphere_${planetData.id}`;
        
        planet.add(atmosphere);
        planet.userData.atmosphere = atmosphere;
    }

    /**
     * Ajoute des nuages à une planète
     */
    addPlanetClouds(planet, planetData, systemData) {
        const cloudGeometry = new THREE.SphereGeometry(
            planetData.radius * 1.02,
            planet.geometry.parameters.widthSegments,
            planet.geometry.parameters.heightSegments
        );
        
        const cloudMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.2,
            side: THREE.FrontSide
        });
        
        // Ajouter de l'animation aux nuages
        cloudMaterial.onBeforeCompile = (shader) => {
            shader.vertexShader = shader.vertexShader.replace(
                '#include <common>',
                `
                #include <common>
                uniform float time;
                `
            );
            
            shader.vertexShader = shader.vertexShader.replace(
                '#include <begin_vertex>',
                `
                #include <begin_vertex>
                transformed.x += sin(transformed.y * 10.0 + time) * 0.01;
                transformed.z += cos(transformed.y * 8.0 + time * 1.2) * 0.01;
                `
            );
        };
        
        const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
        clouds.name = `clouds_${planetData.id}`;
        
        planet.add(clouds);
        planet.userData.clouds = clouds;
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
            
            // Animer les détails de la planète
            this.animatePlanetDetails(planet, deltaTime, speedMultiplier);
        });
        
        // Animer les étoiles
        this.systems.forEach((systemInfo) => {
            const star = systemInfo.star;
            star.rotation.y += deltaTime * SETTINGS.GALAXY.ANIMATION.ROTATION_SPEED * speedMultiplier * 0.5;
        });
    }

    /**
     * Anime les détails d'une planète
     */
    animatePlanetDetails(planet, deltaTime, speedMultiplier) {
        // Animer les anneaux
        if (planet.userData.rings) {
            planet.userData.rings.rotation.z += deltaTime * 0.001 * speedMultiplier;
        }
        
        // Animer l'atmosphère
        if (planet.userData.atmosphere) {
            planet.userData.atmosphere.rotation.y += deltaTime * 0.0005 * speedMultiplier;
        }
        
        // Animer les nuages
        if (planet.userData.clouds) {
            planet.userData.clouds.rotation.y += deltaTime * 0.002 * speedMultiplier;
            planet.userData.clouds.rotation.x += deltaTime * 0.0003 * speedMultiplier;
        }
        
        // Animer les matériaux avec shaders
        if (planet.material && planet.material.uniforms && planet.material.uniforms.time) {
            planet.material.uniforms.time.value += deltaTime;
        }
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
