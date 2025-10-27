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
    const { username, password, role } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 10);

    db.query('SELECT * FROM users WHERE username = ?', [username], (err, result) => {
        if (err) throw err;
        if (result.length > 0) return res.send('Username already exists');

        db.query(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            [username, hashedPassword, role],
            (err, result) => {
                if (err) throw err;
                res.send('Signup successful! <a href="/auth/login">Login here</a>');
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
    const { username, password } = req.body;
    db.query('SELECT * FROM users WHERE username = ?', [username], (err, result) => {
        if (err) throw err;
        if (result.length === 0) return res.send('User not found');

        const user = result[0];
        if (bcrypt.compareSync(password, user.password)) {
            req.session.user = user;
            res.send(`Welcome ${user.role}`);
        } else {
            res.send('Wrong password');
        }
    });
});

module.exports = router;
