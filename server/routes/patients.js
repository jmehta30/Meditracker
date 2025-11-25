const express = require('express');
const router = express.Router();
const { db, requireLogin } = require('../services'); // adjust path if needed

// GET /api/patients - only accessible to doctors
router.get('/patients', requireLogin('doctor'), (req, res) => {
    // Use LOWER() to match role case-insensitively
    const sql = `
        SELECT id AS UserID,
               fullname AS Name,
               email AS Email,
               phone AS Phone
        FROM users
        WHERE LOWER(role) = 'patient'
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching patients:', err);
            return res.status(500).json({ error: 'Failed to fetch patients' });
        }

        if (!results || results.length === 0) {
            console.warn('No patients found in the database.');
        } else {
            console.log(`Found ${results.length} patient(s)`);
        }

        res.json(results); // send all matching patients
    });
});

module.exports = router;
