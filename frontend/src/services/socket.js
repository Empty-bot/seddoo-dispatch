import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Service Socket.io pour les communications temps réel
 */
class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
  }

  /**
   * Connecte au serveur Socket.io
   */
  connect() {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    console.log('Connecting to Socket.io server...');
    
    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket.io connected:', this.socket.id);
      this.connected = true;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket.io disconnected:', reason);
      this.connected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket.io connection error:', error.message);
    });

    return this.socket;
  }

  /**
   * Déconnecte du serveur
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      console.log('Socket.io disconnected');
    }
  }

  /**
   * Demande l'état initial au serveur
   */
  requestInitialState() {
    if (this.socket) {
      this.socket.emit('request_initial_state');
    }
  }

  /**
   * Écoute l'événement d'état initial
   */
  onInitialState(callback) {
    if (this.socket) {
      this.socket.on('initial_state', callback);
    }
  }

  /**
   * Écoute les mises à jour d'affectations
   */
  onAssignmentsUpdate(callback) {
    if (this.socket) {
      this.socket.on('assignments_update', callback);
    }
  }

  /**
   * Écoute les mises à jour de camions
   */
  onTrucksUpdate(callback) {
    if (this.socket) {
      this.socket.on('trucks_update', callback);
    }
  }

  /**
   * Écoute les mises à jour de position individuelles (temps réel)
   */
  onTruckPositionUpdate(callback) {
    if (this.socket) {
      this.socket.on('truck_position_update', callback);
    }
  }

  /**
   * Écoute les mises à jour de pelles
   */
  onShovelsUpdate(callback) {
    if (this.socket) {
      this.socket.on('shovels_update', callback);
    }
  }

  /**
   * Supprime tous les listeners
   */
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  /**
   * Vérifie si connecté
   */
  isConnected() {
    return this.connected && this.socket?.connected;
  }
}

export default new SocketService();