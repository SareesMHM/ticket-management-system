const pool = require('../database/pool');

async function findByTicketId(ticketId) {
  const sql = `
    SELECT
      tc.id,
      tc.ticket_id AS ticketId,
      tc.comment,
      tc.created_at AS createdAt,
      u.id   AS userId,
      u.name AS userName
    FROM ticket_comments tc
    LEFT JOIN users u ON u.id = tc.user_id
    WHERE tc.ticket_id = ?
    ORDER BY tc.created_at ASC
  `;
  const [rows] = await pool.query(sql, [ticketId]);
  return rows;
}

async function create({ ticketId, userId, comment }) {
  const [result] = await pool.query(
    'INSERT INTO ticket_comments (ticket_id, user_id, comment) VALUES (?, ?, ?)',
    [ticketId, userId || null, comment]
  );
  return result.insertId;
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT tc.id, tc.ticket_id AS ticketId, tc.comment, tc.created_at AS createdAt,
            u.id AS userId, u.name AS userName
     FROM ticket_comments tc
     LEFT JOIN users u ON u.id = tc.user_id
     WHERE tc.id = ?`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { findByTicketId, create, findById };
