import MapView from './components/MapView';

function App() {
  
  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold">Dispatch FMS - Fleet Management System</h1>
      </header>

      {/* Map Container */}
      <main className="flex-1 relative">
        <MapView />
      </main>
    </div>
  )
}

export default App
