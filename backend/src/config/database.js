const { Sequelize } = require('sequelize');
const path = require('path');

// Initialiser Sequelize avec SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DATABASE_PATH || path.join(__dirname, '../../database.sqlite'),
  logging: false, // Désactiver les logs SQL (mettre console.log pour debug)
  define: {
    timestamps: true, // Ajoute createdAt et updatedAt automatiquement
    underscored: false // Utiliser camelCase au lieu de snake_case
  }
});

/**
 * Teste la connexion à la base de données
 */
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    process.exit(1);
  }
}

/**
 * Synchronise les models avec la base de données
 * @param {boolean} force - Si true, drop et recrée les tables (ATTENTION: perte de données)
 */
async function syncDatabase(force = false) {
  try {
    await sequelize.sync({ force });
    console.log(`✅ Database synchronized ${force ? '(tables recreated)' : ''}`);
  } catch (error) {
    console.error('❌ Database sync failed:', error);
    throw error;
  }
}

module.exports = {
  sequelize,
  testConnection,
  syncDatabase
};