const { db, withTransaction } = require('../config/db');
const HttpError = require('../utils/httpError');
const { REQUEST_STATUSES, VALID_PRIORITIES, ADMIN_ALLOWED_STATUSES } = require('../utils/constants');
const { assertPositiveInt, assertOptionalString } = require('../middleware/validate');
const { BASE_REQUEST_SELECT, fetchFullRequestById } = require('./requestService');

function getAdminRequestsAndStats(filters = {}) {
  const where = [];
  const params = [];
  for (const key of ['status', 'priority']) {
    if (filters[key]) { where.push(`mr.${key} = ?`); params.push(String(filters[key]).trim().toUpperCase()); }
  }
  for (const key of ['category_id', 'location_id', 'team_id']) {
    if (filters[key]) {
      const col = key === 'team_id' ? 'assigned_team_id' : key;
      where.push(`mr.${col} = ?`); params.push(assertPositiveInt(filters[key], key));
    }
  }
  if (filters.search && String(filters.search).trim()) {
    const search = `%${String(filters.search).trim()}%`;
    where.push('(mr.request_code LIKE ? COLLATE NOCASE OR mr.title LIKE ? COLLATE NOCASE OR mr.description LIKE ? COLLATE NOCASE)');
    params.push(search, search, search);
  }
  const requests = db.prepare(`${BASE_REQUEST_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY CASE mr.status WHEN 'SUBMITTED' THEN 1 WHEN 'UNDER_REVIEW' THEN 2 WHEN 'ASSIGNED' THEN 3
    WHEN 'IN_PROGRESS' THEN 4 WHEN 'ON_HOLD' THEN 5 WHEN 'COMPLETED' THEN 6 ELSE 7 END, mr.created_at DESC`).all(...params);
  const rows = db.prepare('SELECT status, priority, assigned_team_id FROM maintenance_requests').all();
  const stats = { total: rows.length, submitted: 0, under_review: 0, assigned: 0, in_progress: 0,
    on_hold: 0, completed: 0, rejected: 0, high_priority_open: 0 };
  const map = { SUBMITTED: 'submitted', UNDER_REVIEW: 'under_review', ASSIGNED: 'assigned',
    IN_PROGRESS: 'in_progress', ON_HOLD: 'on_hold', COMPLETED: 'completed', REJECTED: 'rejected' };
  for (const row of rows) {
    stats[map[row.status]] += 1;
    if (['HIGH', 'URGENT'].includes(row.priority) && !['COMPLETED', 'REJECTED'].includes(row.status)) stats.high_priority_open += 1;
  }
  const teams = db.prepare('SELECT id, name, code, specialty FROM teams WHERE is_active = 1 ORDER BY name').all();
  const teamPerformance = teams.map((team) => {
    const assigned = rows.filter((row) => row.assigned_team_id === team.id);
    return { ...team, total_assigned: assigned.length,
      assigned_count: assigned.filter((row) => row.status === 'ASSIGNED').length,
      in_progress_count: assigned.filter((row) => row.status === 'IN_PROGRESS').length,
      on_hold_count: assigned.filter((row) => row.status === 'ON_HOLD').length,
      completed_count: assigned.filter((row) => row.status === 'COMPLETED').length };
  });
  return { requests, stats, teamPerformance };
}

function classifyAndAssignRequest(requestIdParam, payload, adminUser) {
  const requestId = assertPositiveInt(requestIdParam, 'Request ID');
  return withTransaction(() => {
    const current = db.prepare('SELECT * FROM maintenance_requests WHERE id = ?').get(requestId);
    if (!current) throw new HttpError(404, 'Maintenance request not found.');
    if ([REQUEST_STATUSES.COMPLETED, REQUEST_STATUSES.REJECTED].includes(current.status))
      throw new HttpError(400, `Cannot classify or reassign a request that is already ${current.status}.`);

    let nextCategoryId = current.category_id;
    if (payload.category_id !== undefined && payload.category_id !== null && payload.category_id !== '') {
      nextCategoryId = assertPositiveInt(payload.category_id, 'Category');
      if (!db.prepare('SELECT id FROM categories WHERE id = ? AND is_active = 1').get(nextCategoryId))
        throw new HttpError(400, 'Selected category does not exist or is inactive.');
    }
    let nextPriority = current.priority;
    if (payload.priority) {
      nextPriority = String(payload.priority).trim().toUpperCase();
      if (!VALID_PRIORITIES.includes(nextPriority)) throw new HttpError(400, `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.`);
    }
    let nextTeamId = current.assigned_team_id;
    let assignedTeamName = null;
    if (payload.assigned_team_id !== undefined) {
      if (payload.assigned_team_id === null || payload.assigned_team_id === '') nextTeamId = null;
      else {
        nextTeamId = assertPositiveInt(payload.assigned_team_id, 'Assigned team');
        const team = db.prepare('SELECT id, name FROM teams WHERE id = ? AND is_active = 1').get(nextTeamId);
        if (!team) throw new HttpError(400, 'Selected maintenance team does not exist or is inactive.');
        assignedTeamName = team.name;
      }
    }
    let nextStatus = current.status;
    if (payload.status) {
      nextStatus = String(payload.status).trim().toUpperCase();
      if (!ADMIN_ALLOWED_STATUSES.includes(nextStatus)) throw new HttpError(400, `Department admin status must be one of: ${ADMIN_ALLOWED_STATUSES.join(', ')}.`);
    } else if (nextTeamId && [REQUEST_STATUSES.SUBMITTED, REQUEST_STATUSES.UNDER_REVIEW].includes(current.status)) nextStatus = REQUEST_STATUSES.ASSIGNED;
    else if (current.status === REQUEST_STATUSES.SUBMITTED) nextStatus = REQUEST_STATUSES.UNDER_REVIEW;
    if (nextStatus === REQUEST_STATUSES.ASSIGNED && !nextTeamId) throw new HttpError(400, 'A maintenance team must be selected when setting status to ASSIGNED.');
    if (nextStatus === REQUEST_STATUSES.REJECTED) nextTeamId = null;

    const adminNotes = payload.admin_notes !== undefined ? assertOptionalString(payload.admin_notes, 'Admin notes', 2000) : current.admin_notes;
    const customComment = assertOptionalString(payload.comment, 'Update comment', 1500);
    if (nextStatus === REQUEST_STATUSES.REJECTED && !customComment && !adminNotes) throw new HttpError(400, 'Please provide a reason when rejecting a maintenance request.');
    const assignedAt = nextStatus === REQUEST_STATUSES.ASSIGNED ? current.assigned_at || new Date().toISOString() : current.assigned_at;
    db.prepare(`UPDATE maintenance_requests SET category_id = ?, priority = ?, assigned_team_id = ?, status = ?,
      admin_notes = ?, reviewed_by = ?, assigned_at = ? WHERE id = ?`).run(nextCategoryId, nextPriority,
      nextTeamId, nextStatus, adminNotes, adminUser.id, assignedAt, requestId);
    let comment = customComment;
    if (!comment) {
      if (nextStatus === REQUEST_STATUSES.ASSIGNED && assignedTeamName) comment = `Assigned to ${assignedTeamName} with ${nextPriority} priority.`;
      else if (nextStatus === REQUEST_STATUSES.UNDER_REVIEW) comment = `Request placed under department review (${nextPriority} priority).`;
      else if (nextStatus === REQUEST_STATUSES.REJECTED) comment = `Request rejected: ${adminNotes}`;
      else comment = `Request updated by department admin (${nextPriority} priority).`;
    }
    db.prepare(`INSERT INTO request_updates (request_id, updated_by, previous_status, new_status, comment)
      VALUES (?, ?, ?, ?, ?)`).run(requestId, adminUser.id, current.status, nextStatus, comment);
    return fetchFullRequestById(db, requestId);
  });
}
module.exports = { getAdminRequestsAndStats, classifyAndAssignRequest };
