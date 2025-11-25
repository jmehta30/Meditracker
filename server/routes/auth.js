const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db/connection');

// Signup page
router.get('/signup', (req, res) => {
    res.sendFile('signup.html', { root: './client' });
});

// Signup POST
router.post('/signup', (req, res) => {
    const { fullname, username, email, phone, password, role } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);

    db.query('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], (err, result) => {
        if (err) throw err;
        if (result.length > 0) return res.json({ success: false, message: 'Username or email already exists' });

        db.query(
            'INSERT INTO users (fullname, username, email, phone, password, role) VALUES (?, ?, ?, ?, ?, ?)',
            [fullname, username, email, phone, hashedPassword, role],
            (err, result) => {
                if (err) throw err;
                res.json({ success: true, message: 'Signup successful! You can now login.' });
            }
        );
    });
});

// Login page
router.get('/login', (req, res) => {
    res.sendFile('login.html', { root: './client' });
});

// Login POST
router.post('/login', (req, res) => {
    const { username, password, role } = req.body;

    db.query('SELECT * FROM users WHERE username = ? AND role = ?', [username, role], (err, result) => {
        if (err) throw err;
        if (result.length === 0) return res.json({ success: false, message: 'User not found or role mismatch' });

        const user = result[0];
        if (bcrypt.compareSync(password, user.password)) {
            req.session.user = user;
            res.json({ success: true, message: `Welcome ${user.role}`, role: user.role });
        } else {
            res.json({ success: false, message: 'Wrong password' });
        }
    });
});

module.exports = router;
