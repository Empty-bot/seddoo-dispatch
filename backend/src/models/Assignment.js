const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Model pour l'historique des affectations
 */
const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  truckId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'truck_id'
  },
  truckName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'truck_name'
  },
  shovelId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'shovel_id'
  },
  shovelName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'shovel_name'
  },
  distance: {
    type: DataTypes.FLOAT,
    allowNull: false,
    comment: 'Distance en kilomètres'
  },
  status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'cancelled'),
    defaultValue: 'pending',
    allowNull: false
  },
  assignedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'assigned_at'
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'completed_at'
  }
}, {
  tableName: 'assignments',
  timestamps: true
});

module.exports = Assignment;