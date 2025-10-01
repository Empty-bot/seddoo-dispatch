import MapView from './components/MapView';
import { testDispatcher } from './utils/testDispatcher';

function App() {
  const handleTest = () => {
    testDispatcher();
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 text-white p-4 shadow-lg flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dispatch FMS - Fleet Management System</h1>
        
        {/* Bouton de test */}
        <button
          onClick={handleTest}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold transition"
        >
          Tester Algorithme
        </button>
      </header>

      {/* Map Container */}
      <main className="flex-1 relative">
        <MapView />
      </main>
    </div>
  );
}

export default App;