const { Truck, Shovel, Assignment } = require('../models');
const { assignAllTrucks } = require('./dispatcher');

/**
 * Service de dispatching automatique
 * Exécute l'algorithme périodiquement et notifie les clients via Socket.io
 */
class DispatchService {
  constructor(io) {
    this.io = io; // Instance Socket.io
    this.intervalId = null;
    this.isRunning = false;
    this.dispatchInterval = parseInt(process.env.DISPATCH_INTERVAL) || 30000; // 30 secondes par défaut
  }

  /**
   * Démarre le service de dispatching automatique
   */
  start() {
    if (this.isRunning) {
      console.log('Dispatch service already running');
      return;
    }

    console.log(`Starting dispatch service (interval: ${this.dispatchInterval}ms)`);
    this.isRunning = true;

    // Exécuter immédiatement au démarrage
    this.executeDispatch();

    // Puis périodiquement
    this.intervalId = setInterval(() => {
      this.executeDispatch();
    }, this.dispatchInterval);
  }

  /**
   * Arrête le service de dispatching automatique
   */
  stop() {
    if (!this.isRunning) {
      console.log('Dispatch service not running');
      return;
    }

    console.log('Stopping dispatch service');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Exécute un cycle de dispatching
   */
  async executeDispatch() {
    try {
      console.log('Executing dispatch cycle...');

      // Récupérer les données depuis la DB
      const trucks = await Truck.findAll();
      const shovels = await Shovel.findAll();

      //DEBUG
      console.log(`📊 Total trucks: ${trucks.length}`);
      console.log(`📊 Total shovels: ${shovels.length}`);

      // Filtrer uniquement les camions libres
      const availableTrucks = trucks.filter(t => t.status === 'libre');

      console.log(`📊 Available trucks (status='libre'): ${availableTrucks.length}`); //DEBUG

      // DEBUG: Afficher les statuts de tous les camions
      trucks.forEach(t => {
        console.log(`  - ${t.id}: status="${t.status}"`);
      });

      if (availableTrucks.length === 0) {
        console.log('✅ No available trucks to dispatch');
        return;
      }

      // Exécuter l'algorithme
      const assignments = assignAllTrucks(trucks, shovels);

      console.log(`📊 Assignments generated: ${assignments.length}`); //DEBUG

      if (assignments.length === 0) {
        console.log('✅ No assignments needed');
        return;
      }

      // Sauvegarder les affectations en base
      const assignmentRecords = await Promise.all(
        assignments.map(assignment =>
          Assignment.create({
            ...assignment,
            status: 'pending',
            assignedAt: new Date()
          })
        )
      );

      // Mettre à jour les camions
      await Promise.all(
        assignments.map(assignment =>
          Truck.update(
            {
              assignedShovelId: assignment.shovelId,
              status: 'en_route'
            },
            {
              where: { id: assignment.truckId }
            }
          )
        )
      );

      // Mettre à jour les pelles
      await Promise.all(
        shovels.map(shovel =>
          Shovel.update(
            { assignedTrucks: shovel.assignedTrucks },
            { where: { id: shovel.id } }
          )
        )
      );

      console.log(`✅ Dispatch completed: ${assignments.length} assignments created`);

      // Notifier tous les clients connectés via Socket.io
      this.notifyClients(assignments, trucks, shovels);

    } catch (error) {
      console.error('❌ Error during dispatch cycle:', error);
    }
  }

  /**
   * Notifie les clients via Socket.io
   */
  notifyClients(assignments, trucks, shovels) {
    // Émettre les nouvelles affectations
    this.io.emit('assignments_update', {
      timestamp: new Date().toISOString(),
      count: assignments.length,
      assignments
    });

    // Émettre les états mis à jour des camions
    this.io.emit('trucks_update', {
      timestamp: new Date().toISOString(),
      trucks: trucks.map(t => ({
        id: t.id,
        name: t.name,
        position: t.position,
        status: t.status,
        assignedShovelId: t.assignedShovelId
      }))
    });

    // Émettre les états mis à jour des pelles
    this.io.emit('shovels_update', {
      timestamp: new Date().toISOString(),
      shovels: shovels.map(s => ({
        id: s.id,
        name: s.name,
        position: s.position,
        assignedTrucks: s.assignedTrucks,
        capacity: s.capacity
      }))
    });

    console.log('Clients notified via Socket.io');
  }

  /**
   * Exécute manuellement un dispatch (appelé par l'API)
   */
  async manualDispatch() {
    console.log('🔧 Manual dispatch triggered');
    await this.executeDispatch();
  }

  /**
   * Retourne le statut du service
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      interval: this.dispatchInterval,
      nextDispatch: this.isRunning ? new Date(Date.now() + this.dispatchInterval) : null
    };
  }
}

module.exports = DispatchService;