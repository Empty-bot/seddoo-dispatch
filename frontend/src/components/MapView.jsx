import { useEffect, useRef, useState } from 'react';
import { updateJourney } from '../services/animator';

function MapView({ trucks, shovels, assignments, journeys, setTrucks, setJourneys }) {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [mapboxLoaded, setMapboxLoaded] = useState(false);
  const [mapReady, setMapReady] = useState(false); 
  const markersRef = useRef({ trucks: {}, shovels: {} }); // Organiser par type
  const linesLayerId = 'assignment-lines'; // ID du layer pour les lignes
  const animationFrameRef = useRef(null); // Pour requestAnimationFrame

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
      center: [-17.4450, 14.7150],
      zoom: 13
    });

    map.current.on('load', () => {
      console.log('Map loaded successfully!');
      setMapReady(true); // MARQUER LA CARTE COMME PRÊTE
    });

    map.current.on('error', (e) => {
      console.error('Map error:', e);
    });

    return () => {
      markersRef.current.trucks = {};
      markersRef.current.shovels = {};
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [mapboxLoaded]);

  // Ajouter les marqueurs UNIQUEMENT quand la carte est prête
  useEffect(() => {
    if (!mapReady) return;
    
    console.log('Map ready, adding markers...');
    addMarkers();
  }, [mapReady]);

  // Ajouter les marqueurs initiaux
  const addMarkers = () => {
    // Ajouter les pelles
    shovels.forEach(shovel => {
      const el = document.createElement('div');
      el.className = 'shovel-marker';
      el.style.backgroundColor = '#FFD700';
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

      markersRef.current.shovels[shovel.id] = marker;
    });

    // Ajouter les camions
    trucks.forEach(truck => {
      const el = document.createElement('div');
      el.className = 'truck-marker';
      el.style.backgroundColor = getColorByStatus(truck.status);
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

      markersRef.current.trucks[truck.id] = marker;
    });

    console.log(`Added ${shovels.length} shovels and ${trucks.length} trucks`);
  };

  // Mettre à jour les marqueurs quand les données changent
  useEffect(() => {
    if (!mapReady) return;

    // Mettre à jour les couleurs des camions selon leur statut
    trucks.forEach(truck => {
      const marker = markersRef.current.trucks[truck.id];
      if (marker) {
        const el = marker.getElement();
        el.style.backgroundColor = getColorByStatus(truck.status);

        // Mettre à jour le popup
        marker.setPopup(
          new window.mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div style="color: black;">
                <h3>${truck.name}</h3>
                <p>Statut: ${truck.status}</p>
                <p>Assigné à: ${truck.assignedShovel || 'Aucun'}</p>
              </div>
            `)
        );
      }
    });

    // Mettre à jour les popups des pelles
    shovels.forEach(shovel => {
      const marker = markersRef.current.shovels[shovel.id];
      if (marker) {
        marker.setPopup(
          new window.mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div style="color: black; font-weight: bold;">
                <h3>${shovel.name}</h3>
                <p>Capacité: ${shovel.capacity} camions</p>
                <p>Assignés: ${shovel.assignedTrucks}</p>
              </div>
            `)
        );
      }
    });
  }, [trucks, shovels, mapReady]);

  // Dessiner les lignes d'affectation
  useEffect(() => {
    if (!mapReady || assignments.length === 0) return;

    // Préparer les données GeoJSON pour les lignes
    const lineFeatures = assignments.map(assignment => {
      const truck = trucks.find(t => t.id === assignment.truckId);
      const shovel = shovels.find(s => s.id === assignment.shovelId);

      if (!truck || !shovel) return null;

      return {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: [truck.position, shovel.position]
        },
        properties: {
          truckId: truck.id,
          shovelId: shovel.id,
          distance: assignment.distance
        }
      };
    }).filter(Boolean); // Enlever les null

    const geojson = {
      type: 'FeatureCollection',
      features: lineFeatures
    };

    // Supprimer l'ancien layer s'il existe
    if (map.current.getLayer(linesLayerId)) {
      map.current.removeLayer(linesLayerId);
    }
    if (map.current.getSource(linesLayerId)) {
      map.current.removeSource(linesLayerId);
    }

    // Ajouter le nouveau layer
    map.current.addSource(linesLayerId, {
      type: 'geojson',
      data: geojson
    });

    map.current.addLayer({
      id: linesLayerId,
      type: 'line',
      source: linesLayerId,
      paint: {
        'line-color': '#3B82F6', // Bleu
        'line-width': 2,
        'line-opacity': 0.7
      }
    });

    console.log(`Drew ${lineFeatures.length} assignment lines`);
  }, [assignments, trucks, shovels, mapReady]);

  // Fonction helper pour la couleur selon le statut
  function getColorByStatus(status) {
    switch (status) {
      case 'libre':
        return '#10B981'; // Vert
      case 'en_route':
        return '#3B82F6'; // Bleu
      case 'chargement':
        return '#F59E0B'; // Orange
      case 'retour':
        return '#8B5CF6'; // Violet
      default:
        return '#6B7280'; // Gris
    }
  }

  // Animation des camions
  useEffect(() => {
    if (!mapReady || journeys.length === 0) return;

    let activeJourneys = [...journeys];

    const animate = () => {
      // Mettre à jour chaque trajet
      activeJourneys = activeJourneys.map(journey => updateJourney(journey));

      // Mettre à jour les positions des marqueurs
      activeJourneys.forEach(journey => {
        if (!journey.completed && journey.currentPosition) {
          const marker = markersRef.current.trucks[journey.truckId];
          if (marker) {
            marker.setLngLat(journey.currentPosition);
          }
        }
      });

      // Filtrer les trajets non terminés
      const remainingJourneys = activeJourneys.filter(j => !j.completed);

      // Si tous les trajets sont terminés
      if (remainingJourneys.length === 0) {
        console.log('Tous les camions sont arrivés !');

        // Mettre à jour les positions finales des camions
        const updatedTrucks = trucks.map(truck => {
          const journey = activeJourneys.find(j => j.truckId === truck.id);
          if (journey) {
            return {
              ...truck,
              position: journey.endPosition,
              status: 'chargement'
            };
          }
          return truck;
        });

        setTrucks(updatedTrucks);
        setJourneys([]);
        return;
      }

      // Continuer l'animation
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // Démarrer l'animation
    animationFrameRef.current = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [journeys, mapReady, trucks, setTrucks, setJourneys]);

  return (
    <div 
      ref={mapContainer} 
      className="w-full h-full"
      style={{ minHeight: '400px' }}
    >
      {!mapReady && (
        <div className="flex items-center justify-center h-full text-white">
          <p>Chargement de la carte...</p>
        </div>
      )}
    </div>
  );
}

export default MapView;