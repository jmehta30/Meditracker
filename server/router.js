const express = require('express');
const path = require('path');
const { db, requireLogin } = require('./services');

const router = express.Router();

// ===== Routes =====

// Home redirects to login
router.get('/', (req, res) => res.redirect('/login'));

// Serve login and signup pages
router.get('/login', (req, res) => res.sendFile(path.resolve(__dirname, '../client/login.html')));
router.get('/signup', (req, res) => res.sendFile(path.resolve(__dirname, '../client/signup.html')));

// ===== Signup =====
router.post('/auth/signup', (req, res) => {
  const { fullname, username, email, phone, password, role } = req.body;

  if (!fullname || !username || !email || !phone || !password || !role) {
    return res.status(400).send('Please fill all fields');
  }

  const query = `
    INSERT INTO users (fullname, username, email, phone, password, role)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.execute(query, [fullname, username, email, phone, password, role], (err) => {
    if (err) {
      console.error('DB Insert Error:', err);
      return res.status(500).send('Error: username or email may already exist');
    }
    return res.redirect('/login');
  });
});

// ===== Login =====
router.post('/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) return res.status(400).send('Please enter both username and password');

  const query = 'SELECT * FROM users WHERE username = ? AND password = ? LIMIT 1';
  db.execute(query, [username, password], (err, results) => {
    if (err) {
      console.error('DB query error:', err);
      return res.status(500).send('Internal server error');
    }

    if (results.length > 0) {
      req.session.user = {
        id: results[0].id,
        username: results[0].username,
        role: results[0].role,
      };

      // Redirect based on role
      if (results[0].role === 'doctor') return res.redirect('/doctor-dashboard');
      if (results[0].role === 'patient') return res.redirect('/patient-dashboard');
      if (results[0].role === 'pharmacist') return res.redirect('/pharmacist-dashboard');
    } else {
      return res.status(401).send('Invalid username or password');
    }
  });
});

// ===== Logout =====
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).send('Error logging out');
    res.redirect('/login');
  });
});

// ===== Dashboards =====
router.get('/doctor-dashboard', requireLogin('doctor'), (req, res) => {
  res.sendFile(path.resolve(__dirname, '../client/doctor-dashboard.html'));
});

router.get('/patient-dashboard', requireLogin('patient'), (req, res) => {
  res.sendFile(path.resolve(__dirname, '../client/patient-dashboard.html'));
});

router.get('/pharmacist-dashboard', requireLogin('pharmacist'), (req, res) => {
  res.sendFile(path.resolve(__dirname, '../client/pharmacist-dashboard.html'));
});

module.exports = router;
