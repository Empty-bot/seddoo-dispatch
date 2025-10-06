const axios = require('axios');

/**
 * Simulateur IoT pour envoyer des positions GPS simulées
 * Simule le comportement de terminaux embarqués sur les camions
 */
class IoTSimulator {
  constructor() {
    this.baseURL = process.env.API_BASE_URL || 'http://localhost:3000/api';
    this.trucks = [];
    this.intervalId = null;
    this.isRunning = false;
    this.updateInterval = 2000; // Mise à jour toutes les 2 secondes
  }

  /**
   * Initialise le simulateur avec la liste des camions
   */
  async initialize() {
    try {
      // Récupérer la liste des camions depuis l'API
      const response = await axios.get(`${this.baseURL}/trucks`);
      this.trucks = response.data.data.map(truck => ({
        id: truck.id,
        name: truck.name,
        position: [...truck.position],
        targetPosition: null, // Position cible (pelle assignée)
        speed: truck.speed || 30,
        status: truck.status
      }));

      console.log(`📡 IoT Simulator initialized with ${this.trucks.length} trucks`);
    } catch (error) {
      console.error('❌ Failed to initialize IoT simulator:', error.message);
    }
  }

  /**
   * Démarre la simulation
   */
  start() {
    if (this.isRunning) {
      console.log('⚠️  IoT Simulator already running');
      return;
    }

    console.log(`🚀 Starting IoT Simulator (interval: ${this.updateInterval}ms)`);
    this.isRunning = true;

    this.intervalId = setInterval(() => {
      this.simulateMovement();
    }, this.updateInterval);
  }

  /**
   * Arrête la simulation
   */
  stop() {
    if (!this.isRunning) {
      console.log('⚠️  IoT Simulator not running');
      return;
    }

    console.log('🛑 Stopping IoT Simulator');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Simule le mouvement des camions
   */
  async simulateMovement() {
    // Pour chaque camion, simuler un petit déplacement aléatoire
    for (const truck of this.trucks) {
      // Si le camion est "libre", il fait des mouvements aléatoires lents
      if (truck.status === 'libre') {
        // Petit mouvement aléatoire (simule un camion qui attend)
        truck.position[0] += (Math.random() - 0.5) * 0.0001; // longitude
        truck.position[1] += (Math.random() - 0.5) * 0.0001; // latitude
      }

      // Envoyer la position au backend
      try {
        await axios.post(`${this.baseURL}/telemetry`, {
          deviceId: truck.id,
          position: truck.position,
          speed: truck.speed,
          status: truck.status,
          fuelLevel: 100 - Math.random() * 10 // Simule consommation de carburant
        });
      } catch (error) {
        // Ignorer les erreurs pour ne pas spammer les logs
        if (error.response?.status !== 404) {
          console.error(`❌ Failed to send telemetry for ${truck.id}:`, error.message);
        }
      }
    }
  }

  /**
   * Met à jour l'état d'un camion (appelé par le dispatch)
   */
  updateTruckStatus(truckId, status, targetPosition = null) {
    const truck = this.trucks.find(t => t.id === truckId);
    if (truck) {
      truck.status = status;
      truck.targetPosition = targetPosition;
    }
  }

  /**
   * Retourne le statut du simulateur
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      trucksCount: this.trucks.length,
      updateInterval: this.updateInterval
    };
  }
}

module.exports = IoTSimulator;