const mysql = require('mysql2/promise');
require('dotenv').config();

// Create the connection pool
const pool = mysql.createPool({
  host: 'localhost',
  user: 'user',
  password: 'Abcd@1234',
  database: 'olxx',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});


// Test the connection
pool.getConnection()
  .then(connection => {
    console.log('✅ Database connected successfully');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
  });

module.exports = pool;