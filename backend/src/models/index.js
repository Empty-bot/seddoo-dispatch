const Truck = require('./Truck');
const Shovel = require('./Shovel');
const Assignment = require('./Assignment');

/**
 * Définir les relations entre models
 */
function setupAssociations() {
  // Un camion peut être assigné à une pelle
  Truck.belongsTo(Shovel, {
    foreignKey: 'assignedShovelId',
    as: 'assignedShovel'
  });

  // Une pelle peut avoir plusieurs camions
  Shovel.hasMany(Truck, {
    foreignKey: 'assignedShovelId',
    as: 'trucks'
  });

  // Les assignments sont liés aux trucks et shovels
  Assignment.belongsTo(Truck, {
    foreignKey: 'truckId',
    as: 'truck'
  });

  Assignment.belongsTo(Shovel, {
    foreignKey: 'shovelId',
    as: 'shovel'
  });
}

setupAssociations();

module.exports = {
  Truck,
  Shovel,
  Assignment
};