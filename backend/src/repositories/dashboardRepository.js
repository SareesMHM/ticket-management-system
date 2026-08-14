const pool = require('../database/pool');

async function getStatusCounts() {
  const [rows] = await pool.query(`
    SELECT status, COUNT(*) AS count
    FROM tickets
    GROUP BY status
  `);
  return rows;
}

async function getOverdueCount() {
  const [rows] = await pool.query(`
    SELECT COUNT(*) AS count
    FROM tickets
    WHERE due_date < NOW() AND status NOT IN ('RESOLVED', 'CLOSED')
  `);
  return rows[0].count;
}

async function getTotalCount() {
  const [rows] = await pool.query('SELECT COUNT(*) AS count FROM tickets');
  return rows[0].count;
}

async function getCountsByPriority() {
  const [rows] = await pool.query(`
    SELECT priority, COUNT(*) AS count
    FROM tickets
    GROUP BY priority
  `);
  return rows;
}

async function getCountsByCategory() {
  const [rows] = await pool.query(`
    SELECT cat.name AS category, COUNT(t.id) AS count
    FROM categories cat
    LEFT JOIN tickets t ON t.category_id = cat.id
    GROUP BY cat.id, cat.name
    ORDER BY count DESC
  `);
  return rows;
}

module.exports = {
  getStatusCounts,
  getOverdueCount,
  getTotalCount,
  getCountsByPriority,
  getCountsByCategory,
};
