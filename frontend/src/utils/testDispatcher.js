import { assignAllTrucks, calculateDistance } from '../services/dispatcher';
import { mockShovels, mockTrucks } from '../data/mockData';

/**
 * Fonction de test pour l'algorithme de dispatching
 */
export function testDispatcher() {
  console.log('=== TEST DISPATCHER ===\n');

  // Cloner les données pour ne pas modifier les originales
  const shovels = JSON.parse(JSON.stringify(mockShovels));
  const trucks = JSON.parse(JSON.stringify(mockTrucks));

  console.log('État initial:');
  console.log(`- ${trucks.length} camions`);
  console.log(`- ${shovels.length} pelles\n`);

  // Exécuter l'algorithme
  const assignments = assignAllTrucks(trucks, shovels);

  console.log('Affectations:');
  assignments.forEach(assignment => {
    console.log(
      `${assignment.truckName} → ${assignment.shovelName} ` +
      `(${assignment.distance.toFixed(2)} km)`
    );
  });

  console.log('\nÉtat des pelles après affectation:');
  shovels.forEach(shovel => {
    const percentage = (shovel.assignedTrucks / shovel.capacity * 100).toFixed(0);
    console.log(
      `${shovel.name}: ${shovel.assignedTrucks}/${shovel.capacity} camions (${percentage}%)`
    );
  });

  console.log('\n=== FIN TEST ===');

  return { assignments, trucks, shovels };
}