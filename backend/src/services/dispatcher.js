/**
 * Service de dispatching - Migré depuis le frontend
 */

/**
 * Calcule la distance entre deux points (Haversine)
 * @param {Array} coord1 - [longitude, latitude]
 * @param {Array} coord2 - [longitude, latitude]
 * @returns {number} Distance en kilomètres
 */
function calculateDistance(coord1, coord2) {
  const [lon1, lat1] = coord1;
  const [lon2, lat2] = coord2;

  const R = 6371; // Rayon de la Terre en km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Algorithme de dispatching simple
 * @param {Object} truck - Camion à affecter
 * @param {Array} shovels - Liste des pelles
 * @returns {Object} Pelle sélectionnée
 */
function simpleDispatch(truck, shovels) {
  let bestShovel = null;
  let minScore = Infinity;

  const SATURATION_PENALTY = 100;

  shovels.forEach(shovel => {
    const distance = calculateDistance(truck.position, shovel.position);
    const isSaturated = shovel.assignedTrucks >= shovel.capacity;
    const saturationPenalty = isSaturated ? SATURATION_PENALTY : 0;
    const score = distance + saturationPenalty;

    if (score < minScore) {
      minScore = score;
      bestShovel = shovel;
    }
  });

  return bestShovel;
}

/**
 * Affecte tous les camions libres aux pelles
 * @param {Array} trucks - Liste des camions (objets Sequelize)
 * @param {Array} shovels - Liste des pelles (objets Sequelize)
 * @returns {Array} Affectations
 */
function assignAllTrucks(trucks, shovels) {
  const assignments = [];

  // Réinitialiser les compteurs
  shovels.forEach(shovel => {
    shovel.assignedTrucks = 0;
  });

  // Filtrer uniquement les camions libres
  const availableTrucks = trucks.filter(t => t.status === 'libre');

  availableTrucks.forEach(truck => {
    const selectedShovel = simpleDispatch(truck, shovels);

    if (selectedShovel) {
      selectedShovel.assignedTrucks++;

      assignments.push({
        truckId: truck.id,
        truckName: truck.name,
        shovelId: selectedShovel.id,
        shovelName: selectedShovel.name,
        distance: calculateDistance(truck.position, selectedShovel.position)
      });
    }
  });

  return assignments;
}

module.exports = {
  calculateDistance,
  simpleDispatch,
  assignAllTrucks
};