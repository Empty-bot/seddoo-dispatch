/**
 * Calcule la distance entre deux points géographiques (formule de Haversine)
 * @param {Array} coord1 - [longitude, latitude]
 * @param {Array} coord2 - [longitude, latitude]
 * @returns {number} Distance en kilomètres
 */
export function calculateDistance(coord1, coord2) {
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

/**
 * Convertit des degrés en radians
 */
function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Algorithme de dispatching simple
 * Critère : distance + pénalité si pelle saturée
 * 
 * @param {Object} truck - Camion à affecter
 * @param {Array} shovels - Liste des pelles disponibles
 * @returns {Object} Pelle sélectionnée
 */
export function simpleDispatch(truck, shovels) {
  let bestShovel = null;
  let minScore = Infinity;

  const SATURATION_PENALTY = 100; // Pénalité si pelle saturée (en km équivalent)

  shovels.forEach(shovel => {
    // Calculer la distance entre le camion et la pelle
    const distance = calculateDistance(truck.position, shovel.position);

    // Calculer la pénalité de saturation
    const isSaturated = shovel.assignedTrucks >= shovel.capacity;
    const saturationPenalty = isSaturated ? SATURATION_PENALTY : 0;

    // Score total = distance + pénalité
    const score = distance + saturationPenalty;

    // Garder la pelle avec le score le plus bas
    if (score < minScore) {
      minScore = score;
      bestShovel = shovel;
    }
  });

  return bestShovel;
}

/**
 * Affecte tous les camions libres aux pelles optimales
 * 
 * @param {Array} trucks - Liste des camions
 * @param {Array} shovels - Liste des pelles
 * @returns {Array} Affectations [{truckId, shovelId, distance}]
 */
export function assignAllTrucks(trucks, shovels) {
  const assignments = [];

  // Réinitialiser les compteurs de camions assignés
  shovels.forEach(shovel => {
    shovel.assignedTrucks = 0;
  });

  // Affecter chaque camion libre
  trucks.forEach(truck => {
    if (truck.status === 'libre') {
      const selectedShovel = simpleDispatch(truck, shovels);

      if (selectedShovel) {
        // Incrémenter le compteur de la pelle
        selectedShovel.assignedTrucks++;

        // Enregistrer l'affectation
        assignments.push({
          truckId: truck.id,
          truckName: truck.name,
          shovelId: selectedShovel.id,
          shovelName: selectedShovel.name,
          distance: calculateDistance(truck.position, selectedShovel.position)
        });

        // Mettre à jour le camion
        truck.assignedShovel = selectedShovel.id;
        truck.status = 'en_route';
      }
    }
  });

  return assignments;
}