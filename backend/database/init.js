const fs = require('fs');
const path = require('path');
const { db, checkConnection, closeDatabase } = require('../config/db');

function initializeDatabase() {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  return checkConnection();
}

if (require.main === module) {
  try {
    initializeDatabase();
    console.log('SQLite database schema initialized successfully.');
  } catch (err) {
    console.error('Database initialization failed:', err.message);
    process.exitCode = 1;
  } finally {
    closeDatabase();
  }
}

module.exports = { initializeDatabase };
