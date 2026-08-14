const pool = require('../database/pool');

/**
 * All ticket-related SQL lives here. Controllers/services never write
 * raw SQL themselves - this keeps query construction, joins and
 * parameterization in one place.
 */

const BASE_SELECT = `
  SELECT
    t.id,
    t.subject,
    t.description,
    t.priority,
    t.status,
    t.due_date        AS dueDate,
    t.created_at       AS createdAt,
    t.updated_at       AS updatedAt,
    c.id                AS customerId,
    c.name              AS customerName,
    c.email             AS customerEmail,
    u.id                AS agentId,
    u.name              AS agentName,
    cat.id              AS categoryId,
    cat.name            AS categoryName
  FROM tickets t
  JOIN customers c   ON c.id = t.customer_id
  LEFT JOIN users u  ON u.id = t.agent_id
  JOIN categories cat ON cat.id = t.category_id
`;

/**
 * Builds the WHERE clause + params shared between the count query and
 * the paginated select, so the total always matches the filtered set.
 */
function buildFilters({ search, status, priority, categoryId, agentId }) {
  const clauses = [];
  const params = [];

  if (search) {
    clauses.push('(t.subject LIKE ? OR c.name LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (status) {
    clauses.push('t.status = ?');
    params.push(status);
  }
  if (priority) {
    clauses.push('t.priority = ?');
    params.push(priority);
  }
  if (categoryId) {
    clauses.push('t.category_id = ?');
    params.push(categoryId);
  }
  if (agentId === 'unassigned') {
    clauses.push('t.agent_id IS NULL');
  } else if (agentId) {
    clauses.push('t.agent_id = ?');
    params.push(agentId);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  return { where, params };
}

async function findAll({ where, params, sortByColumn, sortOrder, limit, offset }) {
  // sortByColumn/sortOrder are pre-validated against a whitelist by the
  // query validator, never interpolated from raw client input.
  const sql = `
    ${BASE_SELECT}
    ${where}
    ORDER BY ${sortByColumn} ${sortOrder}
    LIMIT ? OFFSET ?
  `;
  const [rows] = await pool.query(sql, [...params, limit, offset]);
  return rows;
}

async function count({ where, params }) {
  const sql = `
    SELECT COUNT(*) AS total
    FROM tickets t
    JOIN customers c   ON c.id = t.customer_id
    LEFT JOIN users u  ON u.id = t.agent_id
    JOIN categories cat ON cat.id = t.category_id
    ${where}
  `;
  const [rows] = await pool.query(sql, params);
  return rows[0].total;
}

async function findById(id) {
  const sql = `${BASE_SELECT} WHERE t.id = ?`;
  const [rows] = await pool.query(sql, [id]);
  return rows[0] || null;
}

async function create({ subject, description, customerId, categoryId, agentId, priority, dueDate }) {
  const sql = `
    INSERT INTO tickets (subject, description, customer_id, category_id, agent_id, priority, status, due_date)
    VALUES (?, ?, ?, ?, ?, ?, 'OPEN', ?)
  `;
  const [result] = await pool.query(sql, [
    subject,
    description,
    customerId,
    categoryId,
    agentId || null,
    priority || 'MEDIUM',
    dueDate,
  ]);
  return result.insertId;
}

async function update(id, fields) {
  const columnMap = {
    subject: 'subject',
    description: 'description',
    customerId: 'customer_id',
    categoryId: 'category_id',
    priority: 'priority',
    dueDate: 'due_date',
  };

  const sets = [];
  const params = [];
  for (const [key, column] of Object.entries(columnMap)) {
    if (fields[key] !== undefined) {
      sets.push(`${column} = ?`);
      params.push(fields[key]);
    }
  }
  if (!sets.length) return;

  params.push(id);
  const sql = `UPDATE tickets SET ${sets.join(', ')} WHERE id = ?`;
  await pool.query(sql, params);
}

async function updateStatus(id, status) {
  await pool.query('UPDATE tickets SET status = ? WHERE id = ?', [status, id]);
}

async function updateAssignment(id, agentId) {
  await pool.query('UPDATE tickets SET agent_id = ? WHERE id = ?', [agentId, id]);
}

async function remove(id) {
  await pool.query('DELETE FROM tickets WHERE id = ?', [id]);
}

async function exists(id) {
  const [rows] = await pool.query('SELECT id FROM tickets WHERE id = ?', [id]);
  return rows.length > 0;
}

module.exports = {
  buildFilters,
  findAll,
  count,
  findById,
  create,
  update,
  updateStatus,
  updateAssignment,
  remove,
  exists,
};
