const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Model pour les pelles
 */
const Shovel = sequelize.define('Shovel', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  // Position fixe stockée comme JSON: [longitude, latitude]
  position: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [0, 0]
  },
  capacity: {
    type: DataTypes.INTEGER,
    defaultValue: 4, // Nombre optimal de camions
    allowNull: false
  },
  assignedTrucks: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
    field: 'assigned_trucks'
  },
  status: {
    type: DataTypes.ENUM('active', 'maintenance', 'inactive'),
    defaultValue: 'active',
    allowNull: false
  },
  loadingTime: {
    type: DataTypes.INTEGER,
    defaultValue: 300, // secondes (5 minutes)
    allowNull: false,
    field: 'loading_time'
  }
}, {
  tableName: 'shovels',
  timestamps: true
});

module.exports = Shovel;