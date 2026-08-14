const pool = require('../database/pool');

async function findByTicketId(ticketId) {
  const sql = `
    SELECT
      h.id,
      h.ticket_id  AS ticketId,
      h.old_status AS oldStatus,
      h.new_status AS newStatus,
      h.changed_at AS changedAt,
      u.id   AS changedById,
      u.name AS changedByName
    FROM ticket_status_history h
    LEFT JOIN users u ON u.id = h.changed_by
    WHERE h.ticket_id = ?
    ORDER BY h.changed_at ASC
  `;
  const [rows] = await pool.query(sql, [ticketId]);
  return rows;
}

async function create({ ticketId, oldStatus, newStatus, changedBy }) {
  await pool.query(
    'INSERT INTO ticket_status_history (ticket_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)',
    [ticketId, oldStatus || null, newStatus, changedBy || null]
  );
}

module.exports = { findByTicketId, create };
