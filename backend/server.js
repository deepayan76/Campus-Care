const { config, validateEnv } = require('./config/env');
const { closeDatabase, checkConnection } = require('./config/db');
const { initializeDatabase } = require('./database/init');
const app = require('./app');

async function startServer() {
  validateEnv();

  try {
    initializeDatabase();
    await checkConnection();
    console.log('SQLite database schema and connection verified.');
  } catch (error) {
    console.error('Failed to open SQLite database:', error.message);
    process.exit(1);
  }

  const server = app.listen(config.port, () => {
    console.log(`CampusCare backend listening on http://localhost:${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
