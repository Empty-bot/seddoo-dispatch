const express = require('express');
const router = express.Router();
const { Truck, Shovel, Assignment } = require('../models');
const { assignAllTrucks } = require('../services/dispatcher');

/**
 * GET /api/trucks
 * Récupère tous les camions avec leur pelle assignée
 */
router.get('/trucks', async (req, res) => {
  try {
    const trucks = await Truck.findAll({
      include: [
        {
          model: Shovel,
          as: 'assignedShovel',
          attributes: ['id', 'name', 'position']
        }
      ]
    });

    res.json({
      success: true,
      count: trucks.length,
      data: trucks
    });
  } catch (error) {
    console.error('Error fetching trucks:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch trucks'
    });
  }
});

/**
 * GET /api/shovels
 * Récupère toutes les pelles avec leurs camions assignés
 */
router.get('/shovels', async (req, res) => {
  try {
    const shovels = await Shovel.findAll({
      include: [
        {
          model: Truck,
          as: 'trucks',
          attributes: ['id', 'name', 'status']
        }
      ]
    });

    res.json({
      success: true,
      count: shovels.length,
      data: shovels
    });
  } catch (error) {
    console.error('Error fetching shovels:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch shovels'
    });
  }
});

/**
 * GET /api/assignments
 * Récupère l'historique des affectations
 */
router.get('/assignments', async (req, res) => {
  try {
    const { status, limit = 50 } = req.query;

    const whereClause = status ? { status } : {};

    const assignments = await Assignment.findAll({
      where: whereClause,
      limit: parseInt(limit),
      order: [['assignedAt', 'DESC']]
    });

    res.json({
      success: true,
      count: assignments.length,
      data: assignments
    });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch assignments'
    });
  }
});

/**
 * POST /api/telemetry
 * Reçoit les données de position d'un engin (simulation IoT)
 */
router.post('/telemetry', async (req, res) => {
  try {
    const { deviceId, position, speed, status, fuelLevel } = req.body;

    // Validation basique
    if (!deviceId || !position || !Array.isArray(position) || position.length !== 2) {
      return res.status(400).json({
        success: false,
        error: 'Invalid telemetry data'
      });
    }

    // Mettre à jour le camion
    const [updatedCount] = await Truck.update(
      {
        position,
        speed: speed || 30,
        status: status || 'libre',
        fuelLevel: fuelLevel !== undefined ? fuelLevel : 100,
        lastUpdate: new Date()
      },
      {
        where: { id: deviceId }
      }
    );

    if (updatedCount === 0) {
      return res.status(404).json({
        success: false,
        error: 'Truck not found'
      });
    }

    // Récupérer le camion mis à jour
    const truck = await Truck.findByPk(deviceId);

    res.json({
      success: true,
      data: truck
    });
  } catch (error) {
    console.error('Error updating telemetry:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update telemetry'
    });
  }
});

/**
 * POST /api/dispatch
 * Force un recalcul et une nouvelle affectation
 */
router.post('/dispatch', async (req, res) => {
  try {
    // Récupérer tous les camions et pelles
    const trucks = await Truck.findAll();
    const shovels = await Shovel.findAll();

    // Exécuter l'algorithme
    const assignments = assignAllTrucks(trucks, shovels);

    // Sauvegarder les affectations en base
    const assignmentRecords = await Promise.all(
      assignments.map(assignment =>
        Assignment.create({
          ...assignment,
          status: 'pending'
        })
      )
    );

    // Mettre à jour les camions en base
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

    // Mettre à jour les pelles en base
    await Promise.all(
      shovels.map(shovel =>
        Shovel.update(
          { assignedTrucks: shovel.assignedTrucks },
          { where: { id: shovel.id } }
        )
      )
    );

    res.json({
      success: true,
      message: 'Dispatch completed successfully',
      data: {
        assignmentsCount: assignments.length,
        assignments: assignmentRecords
      }
    });
  } catch (error) {
    console.error('Error during dispatch:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute dispatch'
    });
  }
});

/**
 * POST /api/seed
 * Initialise la base de données avec les données mockées
 */
router.post('/seed', async (req, res) => {
  try {
    // mock data des pelles
    const shovelsData = [
      { id: 'P1', name: 'Pelle 1', position: [-17.4500, 14.7200], capacity: 4, status: 'active' },
      { id: 'P2', name: 'Pelle 2', position: [-17.4450, 14.7150], capacity: 4, status: 'active' },
      { id: 'P3', name: 'Pelle 3', position: [-17.4400, 14.7100], capacity: 3, status: 'active' }
    ];

    // mock data des camions
    const trucksData = [
      { id: 'T1', name: 'Camion 1', position: [-17.4480, 14.7180], speed: 30, capacity: 100 },
      { id: 'T2', name: 'Camion 2', position: [-17.4460, 14.7160], speed: 30, capacity: 100 },
      { id: 'T3', name: 'Camion 3', position: [-17.4440, 14.7140], speed: 30, capacity: 100 },
      { id: 'T4', name: 'Camion 4', position: [-17.4420, 14.7120], speed: 30, capacity: 100 },
      { id: 'T5', name: 'Camion 5', position: [-17.4490, 14.7190], speed: 30, capacity: 100 },
      { id: 'T6', name: 'Camion 6', position: [-17.4470, 14.7170], speed: 30, capacity: 100 },
      { id: 'T7', name: 'Camion 7', position: [-17.4430, 14.7130], speed: 30, capacity: 100 },
      { id: 'T8', name: 'Camion 8', position: [-17.4410, 14.7110], speed: 30, capacity: 100 },
      { id: 'T9', name: 'Camion 9', position: [-17.4485, 14.7185], speed: 30, capacity: 100 },
      { id: 'T10', name: 'Camion 10', position: [-17.4465, 14.7165], speed: 30, capacity: 100 }
    ];

    // Insérer ou mettre à jour les pelles
    await Promise.all(
      shovelsData.map(shovel =>
        Shovel.upsert(shovel)
      )
    );

    // Insérer ou mettre à jour les camions
    await Promise.all(
      trucksData.map(truck =>
        Truck.upsert(truck)
      )
    );

    res.json({
      success: true,
      message: 'Database seeded successfully',
      data: {
        shovels: shovelsData.length,
        trucks: trucksData.length
      }
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to seed database'
    });
  }
});

module.exports = router;