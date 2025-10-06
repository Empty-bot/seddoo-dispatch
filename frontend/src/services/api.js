import axios from 'axios';

const API_BASE_URL = /*import.meta.env.VITE_API_URL ||*/ 'http://localhost:3000/api';

/**
 * Service pour les appels API REST
 */
class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Récupère tous les camions
   */
  async getTrucks() {
    const response = await this.client.get('/trucks');
    return response.data;
  }

  /**
   * Récupère toutes les pelles
   */
  async getShovels() {
    const response = await this.client.get('/shovels');
    return response.data;
  }

  /**
   * Récupère les affectations
   */
  async getAssignments(params = {}) {
    const response = await this.client.get('/assignments', { params });
    return response.data;
  }

  /**
   * Initialise la base de données avec les données mockées
   */
  async seedDatabase() {
    const response = await this.client.post('/seed');
    return response.data;
  }

  /**
   * Déclenche un dispatch manuel
   */
  async triggerDispatch() {
    const response = await this.client.post('/dispatch');
    return response.data;
  }

  /**
   * Démarre le service de dispatching automatique
   */
  async startDispatchService() {
    const response = await this.client.post('/dispatch/start');
    return response.data;
  }

  /**
   * Arrête le service de dispatching automatique
   */
  async stopDispatchService() {
    const response = await this.client.post('/dispatch/stop');
    return response.data;
  }

  /**
   * Récupère le statut du service de dispatching
   */
  async getDispatchStatus() {
    const response = await this.client.get('/dispatch/status');
    return response.data;
  }

  /**
   * Envoie des données de télémétrie (simulation IoT)
   */
  async sendTelemetry(data) {
    const response = await this.client.post('/telemetry', data);
    return response.data;
  }
}

export default new ApiService();