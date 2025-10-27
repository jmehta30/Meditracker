const mysql = require('mysql2');
const dotenv = require('dotenv');
dotenv.config();  // Load .env variables

// Debug to check if env is loaded
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '*****' : 'Not loaded');

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

connection.connect((err) => {
    if (err) console.log('DB Connection Error:', err);
    else console.log('DB Connected');
});

module.exports = connection;
