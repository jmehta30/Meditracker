// =======================
// router.js
// =======================

const express = require("express");
const path = require("path");
const { db, requireLogin } = require("./services");

const router = express.Router();

// ===== AUTH PAGES =====
router.get("/", (req, res) => res.redirect("/login"));
router.get("/login", (req, res) =>
    res.sendFile(path.resolve(__dirname, "../client/login.html"))
);
router.get("/signup", (req, res) =>
    res.sendFile(path.resolve(__dirname, "../client/signup.html"))
);

// ===== SIGNUP =====
router.post("/auth/signup", (req, res) => {
    const { fullname, username, email, phone, password, role } = req.body;

    if (!fullname || !username || !email || !phone || !password || !role) {
        return res.status(400).json({ message: "Please fill all fields" });
    }

    const userSQL = `
        INSERT INTO users (fullname, username, email, phone, password, role)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.execute(userSQL, [fullname, username, email, phone, password, role], (err) => {
        if (err) {
            console.error("Signup DB Error:", err);
            return res.status(500).json({ message: "Username or email already exists" });
        }

        console.log("User signed up:", username);
        return res.status(200).json({ message: "SUCCESS" });
    });
});

// ===== LOGIN =====
router.post("/auth/login", (req, res) => {
    const { username, password } = req.body;

    db.execute(
        `SELECT * FROM users WHERE username = ? AND password = ? LIMIT 1`,
        [username, password],
        (err, results) => {
            if (err) {
                console.error("Login DB error:", err);
                return res.status(500).send("DB error");
            }

            if (results.length === 0)
                return res.status(401).send("Invalid username or password");

            const user = results[0];

            req.session.user = {
                id: user.id,
                username: user.username,
                role: user.role,
            };

            if (user.role === "doctor") return res.redirect("/doctor-dashboard");
            if (user.role === "patient") return res.redirect("/patient-dashboard");
            if (user.role === "pharmacist") return res.redirect("/pharmacist-dashboard");
        }
    );
});

// ===== LOGOUT =====
router.get("/logout", (req, res) => {
    req.session.destroy(() => res.redirect("/login"));
});

// ===== DASHBOARDS =====
router.get("/doctor-dashboard", requireLogin("doctor"), (req, res) =>
    res.sendFile(path.resolve(__dirname, "../client/doctor-dashboard.html"))
);
router.get("/patient-dashboard", requireLogin("patient"), (req, res) =>
    res.sendFile(path.resolve(__dirname, "../client/patient-dashboard.html"))
);
router.get("/pharmacist-dashboard", requireLogin("pharmacist"), (req, res) =>
    res.sendFile(path.resolve(__dirname, "../client/pharmacist-dashboard.html"))
);

// ===== API ROUTES =====

// --- VIEW ALL PATIENTS (from users table) ---
router.get("/api/patients", requireLogin("doctor"), (req, res) => {
    const sql = `
        SELECT id AS PatientID,
               fullname AS Name,
               email AS Email,
               phone AS Phonex
        FROM users
        WHERE role = 'patient'
    `;
    db.execute(sql, [], (err, rows) => {
        if (err) {
            console.error("Error fetching patients:", err);
            return res.status(500).json({ message: "DB error fetching patients" });
        }
        return res.json(rows);
    });
});

// --- ADD PRESCRIPTION (everything from users table) ---
router.post("/api/prescription", requireLogin("doctor"), (req, res) => {
    const { patientID, medication, dosage, frequency, startDate, pharmacy } = req.body;

    if (!patientID || !medication || !dosage || !frequency || !startDate) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const doctorID = req.session.user.id; // Use logged-in user's ID as DoctorID

    console.log("Prescription request:", {
        doctorID,
        patientID,
        medication,
        dosage,
        frequency,
        startDate,
        pharmacy
    });

    const sql = `
        INSERT INTO Prescription
        (PatientID, DoctorID, MedicationName, Dosage, Frequency, StartDate)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.execute(
        sql,
        [patientID, doctorID, medication, dosage, frequency, startDate],
        (err, result) => {
            if (err) {
                console.error("Prescription insert error:", err);
                return res.status(500).json({ message: "DB error inserting prescription" });
            }

            return res.json({
                message: "Prescription added successfully",
                prescriptionID: result.insertId,
                pharmacySelected: pharmacy || null
            });
        }
    );
});// --- FETCH PRESCRIPTIONS BY PATIENT USERNAME ---
router.get("/api/prescriptions", requireLogin("pharmacist"), (req, res) => {
    const { username } = req.query;
    if (!username) return res.status(400).json({ message: "Patient username required" });

    const sql = `
        SELECT p.PrescriptionID,
               uPatient.fullname AS PatientName,
               uDoctor.fullname AS DoctorName,
               p.MedicationName,
               p.Dosage,
               p.Frequency,
               p.StartDate
        FROM Prescription p
        JOIN users uPatient ON p.PatientID = uPatient.id
        JOIN users uDoctor  ON p.DoctorID  = uDoctor.id
        WHERE uPatient.username = ?
    `;
    db.execute(sql, [username], (err, rows) => {
        if (err) {
            console.error("Error fetching prescriptions:", err);
            return res.status(500).json({ message: "DB error fetching prescriptions" });
        }
        return res.json(rows);
    });
});



// ===== EXPORT ROUTER =====
module.exports = router;
