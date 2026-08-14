const mysql = require('mysql2/promise');
require('dotenv').config();

// A single shared connection pool for the whole application.
// Using a pool (rather than one connection) lets Express handle
// concurrent requests without queuing on a single MySQL connection.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3308,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Sarees@123',
  database: process.env.DB_NAME || 'ticket_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: false,
});

module.exports = pool;
