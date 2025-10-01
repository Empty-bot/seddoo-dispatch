import { useState } from 'react';
import MapView from './components/MapView';
import { testDispatcher } from './utils/testDispatcher';
import { assignAllTrucks } from './services/dispatcher';
import { mockShovels, mockTrucks } from './data/mockData';
import { createJourney } from './services/animator';

function App() {
  const [assignments, setAssignments] = useState([]);
  const [trucks, setTrucks] = useState(mockTrucks);
  const [shovels, setShovels] = useState(mockShovels);
  const [journeys, setJourneys] = useState([]); // Trajets en cours

  const handleTest = () => {
    testDispatcher();
  };

  const handleDispatch = () => {
    // Cloner les données
    const trucksClone = JSON.parse(JSON.stringify(trucks));
    const shovelsClone = JSON.parse(JSON.stringify(shovels));

    // Exécuter l'algorithme
    const newAssignments = assignAllTrucks(trucksClone, shovelsClone);

    // Créer les trajets pour l'animation
    const newJourneys = newAssignments.map(assignment => {
      const truck = trucksClone.find(t => t.id === assignment.truckId);
      const shovel = shovelsClone.find(s => s.id === assignment.shovelId);
      return createJourney(truck, shovel, assignment.distance);
    });

    // Mettre à jour les états
    setAssignments(newAssignments);
    setTrucks(trucksClone);
    setShovels(shovelsClone);
    setJourneys(newJourneys);

    console.log('Dispatching effectué:', newAssignments);
    console.log('Trajets créés:', newJourneys);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 text-white p-4 shadow-lg flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dispatch FMS - Fleet Management System</h1>
        
        <div className="flex gap-3">
          {/* Bouton de test */}
          <button
            onClick={handleTest}
            className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded font-semibold transition"
          >
            Tester Console
          </button>

          {/* Bouton de dispatching */}
          <button
            onClick={handleDispatch}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold transition"
          >
            Lancer Dispatch
          </button>
        </div>
      </header>

      {/* Map Container */}
      <main className="flex-1 relative">
        <MapView 
          trucks={trucks}
          shovels={shovels}
          assignments={assignments}
          journeys={journeys}
          setTrucks={setTrucks}
          setJourneys={setJourneys}
        />
      </main>
    </div>
  );
}

export default App;