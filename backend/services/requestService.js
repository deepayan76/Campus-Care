const { db, withTransaction } = require('../config/db');
const HttpError = require('../utils/httpError');
const { REQUEST_STATUSES, PRIORITIES, VALID_PRIORITIES } = require('../utils/constants');
const { generateRequestCode } = require('../utils/requestId');
const { assertNonEmptyString, assertValidEmail, assertPositiveInt, assertOptionalString } = require('../middleware/validate');

const BASE_REQUEST_SELECT = `SELECT mr.*, COALESCE(u.full_name, mr.guest_name, 'Guest User') AS reporter_name,
  COALESCE(u.email, mr.guest_email) AS reporter_email, COALESCE(u.phone, mr.guest_phone) AS reporter_phone,
  CASE WHEN mr.requester_id IS NULL THEN 1 ELSE 0 END AS is_guest_submission,
  c.name AS category_name, l.name AS location_name, l.building_code, l.zone AS location_zone,
  t.name AS assigned_team_name, t.code AS assigned_team_code, rev.full_name AS reviewed_by_name
  FROM maintenance_requests mr JOIN categories c ON c.id = mr.category_id
  JOIN locations l ON l.id = mr.location_id LEFT JOIN teams t ON t.id = mr.assigned_team_id
  LEFT JOIN users u ON u.id = mr.requester_id LEFT JOIN users rev ON rev.id = mr.reviewed_by`;

function fetchUpdatesForRequest(requestId) {
  return db.prepare(`SELECT ru.*, u.full_name AS updated_by_name, u.role AS updated_by_role
    FROM request_updates ru LEFT JOIN users u ON u.id = ru.updated_by
    WHERE ru.request_id = ? ORDER BY ru.created_at ASC, ru.id ASC`).all(requestId);
}

function fetchFullRequestById(_dbClient, requestId) {
  const request = db.prepare(`${BASE_REQUEST_SELECT} WHERE mr.id = ?`).get(requestId);
  return request ? { ...request, updates: fetchUpdatesForRequest(requestId) } : null;
}

function createMaintenanceRequest(payload, currentUser) {
  const title = assertNonEmptyString(payload.title, 'Title', 180);
  const description = assertNonEmptyString(payload.description, 'Description', 4000);
  const categoryId = assertPositiveInt(payload.category_id, 'Category');
  const locationId = assertPositiveInt(payload.location_id, 'Location');
  const roomDetails = assertOptionalString(payload.room_details, 'Room details', 120);
  let priority = PRIORITIES.MEDIUM;
  if (payload.priority) {
    priority = String(payload.priority).trim().toUpperCase();
    if (!VALID_PRIORITIES.includes(priority)) throw new HttpError(400, `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.`);
  }

  let guestName = null;
  let guestEmail = null;
  let guestPhone = assertOptionalString(payload.guest_phone, 'Phone number', 30);
  if (!currentUser) {
    guestName = assertOptionalString(payload.guest_name, 'Your name', 120) || 'Guest User';
    guestEmail = payload.guest_email && String(payload.guest_email).trim()
      ? assertValidEmail(payload.guest_email, 'Your email') : null;
  }

  return withTransaction(() => {
    if (!db.prepare('SELECT id FROM categories WHERE id = ? AND is_active = 1').get(categoryId))
      throw new HttpError(400, 'Selected category does not exist or is inactive.');
    if (!db.prepare('SELECT id FROM locations WHERE id = ? AND is_active = 1').get(locationId))
      throw new HttpError(400, 'Selected campus location does not exist or is inactive.');

    const requestCode = generateRequestCode(db);
    const result = db.prepare(`INSERT INTO maintenance_requests
      (request_code, requester_id, guest_name, guest_email, guest_phone, category_id, location_id,
       title, description, room_details, priority, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(requestCode, currentUser?.id || null,
      guestName, guestEmail, guestPhone, categoryId, locationId, title, description, roomDetails,
      priority, REQUEST_STATUSES.SUBMITTED);
    const requestId = result.lastInsertRowid;
    const initialComment = currentUser ? `Maintenance request submitted by ${currentUser.full_name}.`
      : guestName !== 'Guest User' ? `Maintenance request submitted by guest (${guestName}).`
        : 'Maintenance request submitted by guest.';
    db.prepare(`INSERT INTO request_updates (request_id, updated_by, previous_status, new_status, comment)
      VALUES (?, ?, NULL, ?, ?)`).run(requestId, currentUser?.id || null, REQUEST_STATUSES.SUBMITTED, initialComment);
    return fetchFullRequestById(db, requestId);
  });
}

function trackRequestByCode(rawRequestCode) {
  const requestCode = assertNonEmptyString(rawRequestCode, 'Request ID', 20).toUpperCase();
  const record = db.prepare(`${BASE_REQUEST_SELECT} WHERE UPPER(mr.request_code) = ?`).get(requestCode);
  if (!record) throw new HttpError(404, `No maintenance request found with ID "${requestCode}".`);
  const updates = fetchUpdatesForRequest(record.id);
  const { reporter_email, reporter_phone, ...publicRecord } = record;
  return { ...publicRecord, updates };
}

function getMyRequests(userId, filters = {}) {
  const where = ['mr.requester_id = ?'];
  const params = [userId];
  if (filters.status) { where.push('mr.status = ?'); params.push(String(filters.status).trim().toUpperCase()); }
  return db.prepare(`${BASE_REQUEST_SELECT} WHERE ${where.join(' AND ')} ORDER BY mr.created_at DESC`).all(...params);
}

module.exports = { BASE_REQUEST_SELECT, fetchUpdatesForRequest, fetchFullRequestById,
  createMaintenanceRequest, trackRequestByCode, getMyRequests };
