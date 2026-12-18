const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const { config } = require('./env');

const databasePath = path.isAbsolute(config.databasePath)
  ? config.databasePath
  : path.resolve(__dirname, '..', config.databasePath);
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');
db.pragma('journal_mode = WAL');

function withTransaction(callback) {
  return db.transaction(callback).immediate();
}

function checkConnection() {
  return db.prepare('SELECT datetime(\'now\') AS current_time, sqlite_version() AS sqlite_version').get();
}

function closeDatabase() {
  if (db.open) db.close();
}

module.exports = { db, withTransaction, checkConnection, closeDatabase };
