const { db } = require('../config/db');
const HttpError = require('../utils/httpError');
const { assertNonEmptyString, assertOptionalString } = require('../middleware/validate');

function listCatalogueServices() {
  return db.prepare(`SELECT id, name, description, created_at FROM categories
    WHERE is_active = 1 ORDER BY lower(trim(name)), id`).all();
}
function addCatalogueService(payload) {
  const name = assertNonEmptyString(payload.name, 'Service name', 100);
  const description = assertOptionalString(payload.description, 'Description', 2000);
  try {
    const result = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)').run(name, description);
    return db.prepare('SELECT id, name, description, created_at FROM categories WHERE id = ?').get(result.lastInsertRowid);
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') throw new HttpError(409, 'A maintenance service with this name already exists.');
    throw error;
  }
}
module.exports = { listCatalogueServices, addCatalogueService };
