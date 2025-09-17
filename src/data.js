/**
 * Gestion des données du portfolio
 */

import { SETTINGS } from './settings.js';

class PortfolioData {
    constructor() {
        this.data = null;
        this.cache = new Map();
        this.loading = false;
    }

    /**
     * Charge les données du portfolio depuis le fichier JSON
     */
    async loadPortfolioData() {
        if (this.data) {
            return this.data;
        }

        if (this.loading) {
            // Attendre que le chargement en cours se termine
            return new Promise((resolve) => {
                const checkData = () => {
                    if (this.data) {
                        resolve(this.data);
                    } else {
                        setTimeout(checkData, 100);
                    }
                };
                checkData();
            });
        }

        this.loading = true;

        try {
            const response = await fetch(SETTINGS.DATA.PORTFOLIO_URL);
            
            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            this.data = await response.json();
            this.validateData(this.data);
            
            console.log('Données du portfolio chargées avec succès');
            return this.data;
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            // Retourner des données par défaut en cas d'erreur
            return this.getDefaultData();
        } finally {
            this.loading = false;
        }
    }

    /**
     * Valide la structure des données chargées
     */
    validateData(data) {
        if (!data || !Array.isArray(data.systems)) {
            throw new Error('Structure de données invalide: systems manquant');
        }

        for (const system of data.systems) {
            if (!system.id || !system.name || !system.color || !Array.isArray(system.planets)) {
                throw new Error(`Système invalide: ${system.id || 'unknown'}`);
            }

            for (const planet of system.planets) {
                if (!planet.id || !planet.label || !planet.radius || !planet.orbit) {
                    throw new Error(`Planète invalide: ${planet.id || 'unknown'}`);
                }
            }
        }
    }

    /**
     * Retourne les données par défaut en cas d'erreur de chargement
     */
    getDefaultData() {
        return {
            systems: [
                {
                    id: 'projects',
                    name: 'Projets',
                    color: '#5aa9ff',
                    planets: [
                        {
                            id: 'default-project',
                            label: 'Projet par défaut',
                            radius: 0.5,
                            orbit: 6.0,
                            tech: ['JavaScript', 'Three.js'],
                            role: 'Développeur',
                            date: '2024',
                            desc: 'Projet de démonstration',
                            links: {}
                        }
                    ]
                }
            ]
        };
    }

    /**
     * Obtient tous les systèmes
     */
    getSystems() {
        return this.data ? this.data.systems : [];
    }

    /**
     * Obtient un système par son ID
     */
    getSystemById(systemId) {
        if (!this.data) return null;
        return this.data.systems.find(system => system.id === systemId);
    }

    /**
     * Obtient toutes les planètes
     */
    getPlanets() {
        if (!this.data) return [];
        return this.data.systems.flatMap(system => 
            system.planets.map(planet => ({
                ...planet,
                systemId: system.id,
                systemName: system.name,
                systemColor: system.color
            }))
        );
    }

    /**
     * Obtient une planète par son ID
     */
    getPlanetById(planetId) {
        const planets = this.getPlanets();
        return planets.find(planet => planet.id === planetId);
    }

    /**
     * Obtient les planètes d'un système spécifique
     */
    getPlanetsBySystem(systemId) {
        const system = this.getSystemById(systemId);
        return system ? system.planets : [];
    }

    /**
     * Recherche des planètes par critères
     */
    searchPlanets(criteria) {
        const planets = this.getPlanets();
        
        return planets.filter(planet => {
            // Recherche par texte dans le label ou la description
            if (criteria.text) {
                const searchText = criteria.text.toLowerCase();
                const matchesText = 
                    planet.label.toLowerCase().includes(searchText) ||
                    planet.desc.toLowerCase().includes(searchText) ||
                    planet.tech.some(tech => tech.toLowerCase().includes(searchText));
                
                if (!matchesText) return false;
            }

            // Recherche par technologies
            if (criteria.tech && criteria.tech.length > 0) {
                const hasMatchingTech = criteria.tech.some(requiredTech =>
                    planet.tech.some(planetTech => 
                        planetTech.toLowerCase().includes(requiredTech.toLowerCase())
                    )
                );
                if (!hasMatchingTech) return false;
            }

            // Recherche par système
            if (criteria.systemId) {
                if (planet.systemId !== criteria.systemId) return false;
            }

            // Recherche par rôle
            if (criteria.role) {
                if (planet.role.toLowerCase() !== criteria.role.toLowerCase()) return false;
            }

            return true;
        });
    }

    /**
     * Obtient les statistiques du portfolio
     */
    getStats() {
        if (!this.data) return null;

        const systems = this.getSystems();
        const planets = this.getPlanets();
        
        const techCount = {};
        const roleCount = {};
        
        planets.forEach(planet => {
            // Compter les technologies
            planet.tech.forEach(tech => {
                techCount[tech] = (techCount[tech] || 0) + 1;
            });
            
            // Compter les rôles
            roleCount[planet.role] = (roleCount[planet.role] || 0) + 1;
        });

        return {
            totalSystems: systems.length,
            totalPlanets: planets.length,
            techCount,
            roleCount,
            mostUsedTech: Object.entries(techCount)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([tech, count]) => ({ tech, count }))
        };
    }

    /**
     * Met en cache une requête
     */
    cacheQuery(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    /**
     * Récupère une requête du cache
     */
    getCachedQuery(key) {
        const cached = this.cache.get(key);
        if (!cached) return null;

        // Vérifier si le cache a expiré
        if (Date.now() - cached.timestamp > SETTINGS.DATA.CACHE_DURATION) {
            this.cache.delete(key);
            return null;
        }

        return cached.data;
    }

    /**
     * Vide le cache
     */
    clearCache() {
        this.cache.clear();
    }

    /**
     * Recharge les données
     */
    async reload() {
        this.data = null;
        this.clearCache();
        return await this.loadPortfolioData();
    }
}

// Instance singleton
const portfolioData = new PortfolioData();

export default portfolioData;
