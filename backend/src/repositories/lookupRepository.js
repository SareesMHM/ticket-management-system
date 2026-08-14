const pool = require('../database/pool');

async function findAllCustomers() {
  const [rows] = await pool.query('SELECT id, name, email, phone FROM customers ORDER BY name ASC');
  return rows;
}

async function findCustomerById(id) {
  const [rows] = await pool.query('SELECT id, name, email, phone FROM customers WHERE id = ?', [id]);
  return rows[0] || null;
}

async function findAllAgents() {
  const [rows] = await pool.query("SELECT id, name, email, role FROM users ORDER BY name ASC");
  return rows;
}

async function findAgentById(id) {
  const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

async function findAllCategories() {
  const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name ASC');
  return rows;
}

async function findCategoryById(id) {
  const [rows] = await pool.query('SELECT id, name FROM categories WHERE id = ?', [id]);
  return rows[0] || null;
}

module.exports = {
  findAllCustomers,
  findCustomerById,
  findAllAgents,
  findAgentById,
  findAllCategories,
  findCategoryById,
};
