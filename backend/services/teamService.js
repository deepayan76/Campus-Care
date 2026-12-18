const { db, withTransaction } = require('../config/db');
const HttpError = require('../utils/httpError');
const { REQUEST_STATUSES, TEAM_ALLOWED_STATUSES } = require('../utils/constants');
const { assertPositiveInt, assertNonEmptyString, assertOptionalString } = require('../middleware/validate');
const { BASE_REQUEST_SELECT, fetchFullRequestById } = require('./requestService');

function getTeamRequests(teamUser, filters = {}) {
  if (!teamUser.team_id) throw new HttpError(403, 'Your account is not linked to a maintenance team.');
  const where = ['mr.assigned_team_id = ?'];
  const params = [teamUser.team_id];
  for (const key of ['status', 'priority']) {
    if (filters[key]) { where.push(`mr.${key} = ?`); params.push(String(filters[key]).trim().toUpperCase()); }
  }
  const requests = db.prepare(`${BASE_REQUEST_SELECT} WHERE ${where.join(' AND ')} ORDER BY
    CASE mr.status WHEN 'ASSIGNED' THEN 1 WHEN 'IN_PROGRESS' THEN 2 WHEN 'ON_HOLD' THEN 3 WHEN 'COMPLETED' THEN 4 ELSE 5 END,
    CASE mr.priority WHEN 'URGENT' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'MEDIUM' THEN 3 ELSE 4 END, mr.updated_at DESC`).all(...params);
  const rows = db.prepare('SELECT status FROM maintenance_requests WHERE assigned_team_id = ?').all(teamUser.team_id);
  const summary = { total: rows.length, assigned: 0, in_progress: 0, on_hold: 0, completed: 0 };
  const map = { ASSIGNED: 'assigned', IN_PROGRESS: 'in_progress', ON_HOLD: 'on_hold', COMPLETED: 'completed' };
  rows.forEach((row) => { if (map[row.status]) summary[map[row.status]] += 1; });
  return { requests, summary };
}

function addTeamProgressUpdate(requestIdParam, payload, teamUser) {
  if (!teamUser.team_id) throw new HttpError(403, 'Your account is not linked to a maintenance team.');
  const requestId = assertPositiveInt(requestIdParam, 'Request ID');
  const comment = assertNonEmptyString(payload.comment, 'Progress comment', 2000);
  const resolutionNotes = assertOptionalString(payload.resolution_notes, 'Resolution notes', 2000);
  return withTransaction(() => {
    const current = db.prepare('SELECT * FROM maintenance_requests WHERE id = ?').get(requestId);
    if (!current) throw new HttpError(404, 'Maintenance request not found.');
    if (current.assigned_team_id !== teamUser.team_id) throw new HttpError(403, 'This request is not assigned to your maintenance team.');
    if ([REQUEST_STATUSES.COMPLETED, REQUEST_STATUSES.REJECTED].includes(current.status))
      throw new HttpError(400, `Cannot update a maintenance request that is already ${current.status}.`);
    let nextStatus = current.status;
    if (payload.status) {
      nextStatus = String(payload.status).trim().toUpperCase();
      if (!TEAM_ALLOWED_STATUSES.includes(nextStatus)) throw new HttpError(400, `Team update status must be one of: ${TEAM_ALLOWED_STATUSES.join(', ')}.`);
    }
    const nextResolutionNotes = nextStatus === REQUEST_STATUSES.COMPLETED
      ? resolutionNotes || comment : resolutionNotes !== null ? resolutionNotes : current.resolution_notes;
    const completedAt = nextStatus === REQUEST_STATUSES.COMPLETED ? new Date().toISOString() : current.completed_at;
    db.prepare('UPDATE maintenance_requests SET status = ?, resolution_notes = ?, completed_at = ? WHERE id = ?')
      .run(nextStatus, nextResolutionNotes, completedAt, requestId);
    db.prepare(`INSERT INTO request_updates (request_id, updated_by, previous_status, new_status, comment)
      VALUES (?, ?, ?, ?, ?)`).run(requestId, teamUser.id, current.status, nextStatus, comment);
    return fetchFullRequestById(db, requestId);
  });
}
module.exports = { getTeamRequests, addTeamProgressUpdate };
