const { db } = require('../config/db');
const { VALID_STATUSES, VALID_PRIORITIES } = require('../utils/constants');

function getMetadata() {
  return {
    categories: db.prepare(`SELECT id, name, description FROM categories WHERE is_active = 1 ORDER BY lower(trim(name)), id`).all(),
    locations: db.prepare(`SELECT id, name, building_code, zone FROM locations WHERE is_active = 1 ORDER BY name`).all(),
    teams: db.prepare(`SELECT id, name, code, specialty, contact_email FROM teams WHERE is_active = 1 ORDER BY name`).all(),
    statuses: VALID_STATUSES,
    priorities: VALID_PRIORITIES,
  };
}
module.exports = { getMetadata };
