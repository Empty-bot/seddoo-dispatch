import { useEffect, useRef, useState } from 'react';
import { mockShovels, mockTrucks } from '../data/mockData';

function MapView() {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [mapboxLoaded, setMapboxLoaded] = useState(false);
  const markersRef = useRef([]); // Stocker les références des marqueurs

  // Vérifier si Mapbox est chargé
  useEffect(() => {
    if (window.mapboxgl) {
      setMapboxLoaded(true);
      return;
    }

    const checkMapbox = setInterval(() => {
      if (window.mapboxgl) {
        console.log('Mapbox GL JS loaded from CDN');
        setMapboxLoaded(true);
        clearInterval(checkMapbox);
      }
    }, 100);

    const timeout = setTimeout(() => {
      clearInterval(checkMapbox);
      console.error('Mapbox GL JS failed to load after 10s');
    }, 10000);

    return () => {
      clearInterval(checkMapbox);
      clearTimeout(timeout);
    };
  }, []);

  // Initialiser la carte
  useEffect(() => {
    if (!mapboxLoaded || map.current) return;

    console.log('Initializing map...');

    window.mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

    map.current = new window.mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-17.4450, 14.7150], // Centré sur la zone des engins
      zoom: 13
    });

    map.current.on('load', () => {
      console.log('Map loaded successfully!');
      addMarkers(); // Ajouter les marqueurs une fois la carte chargée
    });

    map.current.on('error', (e) => {
      console.error('Map error:', e);
    });

    return () => {
      // Nettoyer les marqueurs
      markersRef.current.forEach(marker => marker.remove());
      if (map.current) {
        map.current.remove();
      }
    };
  }, [mapboxLoaded]);

  // Fonction pour ajouter les marqueurs
  const addMarkers = () => {
    // Ajouter les pelles (marqueurs jaunes)
    mockShovels.forEach(shovel => {
      const el = document.createElement('div');
      el.className = 'shovel-marker';
      el.style.backgroundColor = '#FFD700'; // Or
      el.style.width = '30px';
      el.style.height = '30px';
      el.style.borderRadius = '50%';
      el.style.border = '3px solid #FFF';
      el.style.cursor = 'pointer';
      el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';

      const marker = new window.mapboxgl.Marker(el)
        .setLngLat(shovel.position)
        .setPopup(
          new window.mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div style="color: black; font-weight: bold;">
                <h3>${shovel.name}</h3>
                <p>Capacité: ${shovel.capacity} camions</p>
                <p>Assignés: ${shovel.assignedTrucks}</p>
              </div>
            `)
        )
        .addTo(map.current);

      markersRef.current.push(marker);
    });

    // Ajouter les camions (marqueurs verts)
    mockTrucks.forEach(truck => {
      const el = document.createElement('div');
      el.className = 'truck-marker';
      el.style.backgroundColor = '#10B981'; // Vert
      el.style.width = '20px';
      el.style.height = '20px';
      el.style.borderRadius = '50%';
      el.style.border = '2px solid #FFF';
      el.style.cursor = 'pointer';
      el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';

      const marker = new window.mapboxgl.Marker(el)
        .setLngLat(truck.position)
        .setPopup(
          new window.mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div style="color: black;">
                <h3>${truck.name}</h3>
                <p>Statut: ${truck.status}</p>
                <p>Capacité: ${truck.capacity}t</p>
              </div>
            `)
        )
        .addTo(map.current);

      markersRef.current.push(marker);
    });

    console.log(`Added ${mockShovels.length} shovels and ${mockTrucks.length} trucks`);
  };

  return (
    <div 
      ref={mapContainer} 
      className="w-full h-full"
      style={{ minHeight: '400px' }}
    >
      {!mapboxLoaded && (
        <div className="flex items-center justify-center h-full text-white">
          <p>Chargement de la carte...</p>
        </div>
      )}
    </div>
  );
}

export default MapView;