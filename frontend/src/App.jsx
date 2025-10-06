import { useState, useEffect } from 'react';
import MapView from './components/MapView';
import api from './services/api';
import socket from './services/socket';

function App() {
  const [assignments, setAssignments] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [shovels, setShovels] = useState([]);
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  // Initialisation : Connexion Socket.io et chargement données
  useEffect(() => {
    console.log('🔧 Initializing app...'); //DEBUG
    initializeApp();

    return () => {
      console.log('🔧 Cleaning up...'); //DEBUG
      socket.disconnect();
    };
  }, []);

  // Setup des listeners Socket.io
  useEffect(() => {
    console.log('🔧 Setting up Socket.io listeners, connected:', socket.isConnected()); //DEBUG

    if (!socket.isConnected()) return;

    // Écouter l'état initial
    socket.onInitialState((data) => {
      console.log('Initial state received:', data);
      setTrucks(data.trucks || []);
      setShovels(data.shovels || []);
      setAssignments(data.assignments || []);
      setLoading(false);
    });

    // Écouter les mises à jour d'affectations
    socket.onAssignmentsUpdate((data) => {
      console.log('Assignments updated:', data);
      setAssignments(data.assignments || []);
      // Créer les journeys pour l'animation (on gardera cette logique côté client)
    });

    // Écouter les mises à jour de camions
    socket.onTrucksUpdate((data) => {
      console.log('Trucks updated:', data);
      setTrucks(data.trucks || []);
    });

    // NOUVEAU : Écouter les mises à jour de position en temps réel
    socket.onTruckPositionUpdate((data) => {
      console.log('📡 Truck position updated:', data.truckId);
      
      setTrucks(prevTrucks => 
        prevTrucks.map(truck => 
          truck.id === data.truckId 
            ? { ...truck, position: data.position, status: data.status, speed: data.speed }
            : truck
        )
      );
    });

    // Écouter les mises à jour de pelles
    socket.onShovelsUpdate((data) => {
      console.log('Shovels updated:', data);
      setShovels(data.shovels || []);
    });

    

    return () => {
      socket.removeAllListeners();
    };
  }, [connected]);

  /**
   * Initialise l'application
   */
  async function initializeApp() {
    try {
      console.log('🔧 Starting initialization...'); //DEBUG
      setLoading(true);

      // Connecter Socket.io
      const socketInstance = socket.connect();

      
      // Attendre que la connexion soit établie
      socketInstance.on('connect', () => {
        console.log('✅ Socket connected, requesting initial state...'); //DEBUG
        setConnected(true);
        
        // Petit délai pour s'assurer que les listeners sont en place
        setTimeout(() => {
          socket.requestInitialState();
          console.log('Initial state requested'); //DEBUG
        }, 500);
      });

    } catch (error) {
      console.error('Error initializing app:', error);
      setLoading(false);
    }
  }

  /**
   * Initialise la base de données avec les données mockées
   */
  async function handleSeedDatabase() {
    try {
      const result = await api.seedDatabase();
      console.log('Database seeded:', result);
      alert(`Base de données initialisée !\n${result.data.trucks} camions, ${result.data.shovels} pelles`);
      
      // Recharger les données
      socket.requestInitialState();
    } catch (error) {
      console.error('Error seeding database:', error);
      alert('Erreur lors de l\'initialisation de la base de données');
    }
  }

  /**
   * Déclenche manuellement le dispatching
   */
  async function handleDispatch() {
    try {
      const result = await api.triggerDispatch();
      console.log('Dispatch triggered:', result);
      // Les mises à jour arriveront via Socket.io
    } catch (error) {
      console.error('Error triggering dispatch:', error);
      alert('Erreur lors du dispatching');
    }
  }

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Connexion au système...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 text-white p-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Dispatch FMS - Fleet Management System</h1>
            <p className="text-sm text-gray-400 mt-1">
              {connected ? '🟢 Connecté' : '🔴 Déconnecté'} | 
              {' '}{trucks.length} camions | {shovels.length} pelles
            </p>
          </div>
          
          <div className="flex gap-3">
            {/* Bouton Initialiser DB */}
            <button
              onClick={handleSeedDatabase}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-semibold transition"
            >
              Initialiser DB
            </button>

            {/* Bouton Dispatch */}
            <button
              onClick={handleDispatch}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold transition"
            >
              Lancer Dispatch
            </button>
          </div>
        </div>
      </header>

      {/* Map Container */}
       <main className="flex-1 relative">
        {trucks.length === 0 && shovels.length === 0 ? (
          <div className="flex items-center justify-center h-full text-white">
            <div className="text-center">
              <p className="text-xl mb-4">Aucune donnée disponible</p>
              <button
                onClick={handleSeedDatabase}
                className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded font-semibold transition"
              >
                Initialiser la base de données
              </button>
            </div>
          </div>
        ) : (
          <MapView 
            trucks={trucks}
            shovels={shovels}
            assignments={assignments}
            journeys={journeys}
            setTrucks={setTrucks}
            setJourneys={setJourneys}
          />
        )}
      </main>
    </div>
  );
}

export default App;