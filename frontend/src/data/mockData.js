// Positions des pelles (fixes)
export const mockShovels = [
  {
    id: 'P1',
    name: 'Pelle 1',
    position: [-17.4500, 14.7200], // [longitude, latitude]
    assignedTrucks: 0,
    capacity: 4, // Nombre optimal de camions
    status: 'active'
  },
  {
    id: 'P2',
    name: 'Pelle 2',
    position: [-17.4450, 14.7150],
    assignedTrucks: 0,
    capacity: 4,
    status: 'active'
  },
  {
    id: 'P3',
    name: 'Pelle 3',
    position: [-17.4400, 14.7100],
    assignedTrucks: 0,
    capacity: 3,
    status: 'active'
  }
];

// Positions des camions (mobiles)
export const mockTrucks = [
  {
    id: 'T1',
    name: 'Camion 1',
    position: [-17.4480, 14.7180],
    status: 'libre', // libre, en_route, chargement, retour
    assignedShovel: null,
    speed: 30, // km/h
    capacity: 100 // tonnes
  },
  {
    id: 'T2',
    name: 'Camion 2',
    position: [-17.4460, 14.7160],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T3',
    name: 'Camion 3',
    position: [-17.4440, 14.7140],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T4',
    name: 'Camion 4',
    position: [-17.4420, 14.7120],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T5',
    name: 'Camion 5',
    position: [-17.4490, 14.7190],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T6',
    name: 'Camion 6',
    position: [-17.4470, 14.7170],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T7',
    name: 'Camion 7',
    position: [-17.4430, 14.7130],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T8',
    name: 'Camion 8',
    position: [-17.4410, 14.7110],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T9',
    name: 'Camion 9',
    position: [-17.4485, 14.7185],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  },
  {
    id: 'T10',
    name: 'Camion 10',
    position: [-17.4465, 14.7165],
    status: 'libre',
    assignedShovel: null,
    speed: 30,
    capacity: 100
  }
];