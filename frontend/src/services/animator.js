/**
 * Interpole linéairement entre deux positions
 * @param {Array} start - Position de départ [lon, lat]
 * @param {Array} end - Position d'arrivée [lon, lat]
 * @param {number} progress - Progression (0 à 1)
 * @returns {Array} Position interpolée [lon, lat]
 */
export function interpolatePosition(start, end, progress) {
  const [lon1, lat1] = start;
  const [lon2, lat2] = end;

  const lon = lon1 + (lon2 - lon1) * progress;
  const lat = lat1 + (lat2 - lat1) * progress;

  return [lon, lat];
}

/**
 * Calcule le temps de trajet en secondes
 * @param {number} distance - Distance en km
 * @param {number} speed - Vitesse en km/h
 * @returns {number} Temps en secondes
 */
export function calculateTravelTime(distance, speed) {
  // temps (h) = distance (km) / vitesse (km/h)
  // temps (s) = temps (h) * 3600
  return (distance / speed) * 3600;
}

/**
 * Crée un objet de trajet pour un camion
 * @param {Object} truck - Camion
 * @param {Object} shovel - Pelle de destination
 * @param {number} distance - Distance à parcourir
 * @returns {Object} Trajet avec infos d'animation
 */
export function createJourney(truck, shovel, distance) {
  const travelTime = calculateTravelTime(distance, truck.speed);

  return {
    truckId: truck.id,
    startPosition: [...truck.position], // Clone
    endPosition: [...shovel.position],  // Clone
    startTime: Date.now(),
    duration: travelTime * 1000, // Convertir en millisecondes
    progress: 0,
    completed: false
  };
}

/**
 * Met à jour la progression d'un trajet
 * @param {Object} journey - Trajet à mettre à jour
 * @returns {Object} Trajet mis à jour avec nouvelle position
 */
export function updateJourney(journey) {
  const now = Date.now();
  const elapsed = now - journey.startTime;
  const progress = Math.min(elapsed / journey.duration, 1);

  const currentPosition = interpolatePosition(
    journey.startPosition,
    journey.endPosition,
    progress
  );

  return {
    ...journey,
    progress,
    currentPosition,
    completed: progress >= 1
  };
}