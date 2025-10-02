const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Model pour les camions
 */
const Truck = sequelize.define('Truck', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  // Position stockée comme JSON: [longitude, latitude]
  position: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [0, 0]
  },
  status: {
    type: DataTypes.ENUM('libre', 'en_route', 'chargement', 'retour'),
    defaultValue: 'libre',
    allowNull: false
  },
  assignedShovelId: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'assigned_shovel_id'
  },
  speed: {
    type: DataTypes.FLOAT,
    defaultValue: 30.0, // km/h
    allowNull: false
  },
  capacity: {
    type: DataTypes.INTEGER,
    defaultValue: 100, // tonnes
    allowNull: false
  },
  fuelLevel: {
    type: DataTypes.FLOAT,
    defaultValue: 100.0, // pourcentage
    allowNull: true,
    field: 'fuel_level'
  },
  lastUpdate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'last_update'
  }
}, {
  tableName: 'trucks',
  timestamps: true
});

module.exports = Truck;