import { useEffect, useRef, useState } from 'react';

function MapView() {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [mapboxLoaded, setMapboxLoaded] = useState(false);

  // Vérifier si Mapbox est chargé
  useEffect(() => {
    // Si déjà chargé
    if (window.mapboxgl) {
      setMapboxLoaded(true);
      return;
    }

    // Sinon, attendre qu'il se charge
    const checkMapbox = setInterval(() => {
      if (window.mapboxgl) {
        console.log('Mapbox GL JS loaded from CDN');
        setMapboxLoaded(true);
        clearInterval(checkMapbox);
      }
    }, 100);

    // Timeout après 10 secondes
    const timeout = setTimeout(() => {
      clearInterval(checkMapbox);
      console.error('Mapbox GL JS failed to load after 10s');
    }, 10000);

    return () => {
      clearInterval(checkMapbox);
      clearTimeout(timeout);
    };
  }, []);

  // Initialiser la carte une fois Mapbox chargé
  useEffect(() => {
    if (!mapboxLoaded || map.current) return;

    console.log('Initializing map...');

    window.mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

    map.current = new window.mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-17.4467, 14.7167],
      zoom: 12
    });

    map.current.on('load', () => {
      console.log('Map loaded successfully!');
    });

    map.current.on('error', (e) => {
      console.error('Map error:', e);
    });

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, [mapboxLoaded]);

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