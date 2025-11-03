const mysql = require('mysql2');

// ===== MySQL connection =====
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
});

db.connect((err) => {
  if (err) console.error('❌ DB Connection Error:', err);
  else console.log('✅ DB Connected');
});

// ===== Middleware: Require login and role =====
function requireLogin(role) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (role && req.session.user.role !== role) return res.status(403).send('Access denied');
    next();
  };
}

module.exports = { db, requireLogin };
