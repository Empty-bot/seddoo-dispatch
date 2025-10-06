require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { testConnection, syncDatabase } = require('./config/database');
const { Truck, Shovel, Assignment } = require('./models');
const apiRoutes = require('./routes/api');
const DispatchService = require('./services/dispatchService');
const IoTSimulator = require('./services/iotSimulator');

// Initialiser Express
const app = express();
const server = http.createServer(app);

// Initialiser Socket.io avec CORS
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Rendre Socket.io accessible dans les routes
app.set('io', io);

// Initialiser le service de dispatching
const dispatchService = new DispatchService(io);

// Initialiser le simulateur IoT
const iotSimulator = new IoTSimulator();


// Middlewares
app.use(cors());
app.use(express.json());

// Rendre le service de dispatching accessible dans les routes
app.locals.dispatchService = dispatchService;


// Routes API
app.use('/api', apiRoutes);

// Route de santé
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV, 
    dispatchService: dispatchService.getStatus()
  });
});

// Route pour contrôler le service de dispatching
app.post('/api/dispatch/start', (req, res) => {
  dispatchService.start();
  res.json({
    success: true,
    message: 'Dispatch service started',
    status: dispatchService.getStatus()
  });
});

app.post('/api/dispatch/stop', (req, res) => {
  dispatchService.stop();
  res.json({
    success: true,
    message: 'Dispatch service stopped',
    status: dispatchService.getStatus()
  });
});

app.get('/api/dispatch/status', (req, res) => {
  res.json({
    success: true,
    status: dispatchService.getStatus()
  });
});

// Routes pour contrôler le simulateur IoT
app.post('/api/simulator/start', async (req, res) => {
  try {
    await iotSimulator.initialize();
    iotSimulator.start();
    res.json({
      success: true,
      message: 'IoT Simulator started',
      status: iotSimulator.getStatus()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/simulator/stop', (req, res) => {
  iotSimulator.stop();
  res.json({
    success: true,
    message: 'IoT Simulator stopped',
    status: iotSimulator.getStatus()
  });
});

app.get('/api/simulator/status', (req, res) => {
  res.json({
    success: true,
    status: iotSimulator.getStatus()
  });
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  // Envoyer l'état actuel au nouveau client
  socket.on('request_initial_state', async () => {
    try {
      const trucks = await Truck.findAll();
      const shovels = await Shovel.findAll();
      const assignments = await Assignment.findAll({
        limit: 50,
        order: [['assignedAt', 'DESC']]
      });

      socket.emit('initial_state', {
        trucks,
        shovels,
        assignments
      });
    } catch (error) {
      console.error('Error sending initial state:', error);
      socket.emit('error', { message: 'Failed to load initial state' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Fonction d'initialisation
async function startServer() {
  try {
    // Tester la connexion DB
    await testConnection();

    // Synchroniser les models (créer les tables)
    await syncDatabase(false); // false = ne pas drop les tables existantes

    // Démarrer le serveur
    const PORT = process.env.PORT || 3000;
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);

      // Démarrer le service de dispatching automatique
      dispatchService.start();

      // Démarrer le simulateur IoT automatiquement
      iotSimulator.initialize();
      iotSimulator.start();
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Gérer l'arrêt propre du serveur
process.on('SIGINT', () => {
  console.log('\n Shutting down gracefully...');
  dispatchService.stop();
  iotSimulator.stop(); 
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

// Démarrer
startServer();

// Exporter pour les tests
module.exports = { app, io, server, dispatchService, iotSimulator };