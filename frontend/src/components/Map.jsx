import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

function Map() {
  const mapContainer = useRef(null);
  const map = useRef(null);

  // Configurer le token Mapbox
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    // Éviter de créer plusieurs instances de la carte
    if (map.current) return;

    // Initialiser la carte
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-17.4467, 14.7167], // Coordonnées de Dakar
      zoom: 12
    });

    // Cleanup quand le composant est démonté
    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  return (
    <div 
      ref={mapContainer} 
      className="w-full h-full"
    />
  );
}

export default Map;