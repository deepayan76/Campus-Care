function generateRequestCode(dbClient, date = new Date()) {
  const year = date.getFullYear();
  const prefix = `CC-${year}-`;
  const row = dbClient.prepare(`SELECT MAX(CAST(substr(request_code, ?) AS INTEGER)) AS max_seq
    FROM maintenance_requests WHERE request_code LIKE ?`).get(prefix.length + 1, `${prefix}%`);
  return `${prefix}${String(Number(row.max_seq || 0) + 1).padStart(4, '0')}`;
}

module.exports = { generateRequestCode };
