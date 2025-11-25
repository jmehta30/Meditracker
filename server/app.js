require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const routes = require('./router'); // your auth router
const patientsRouter = require('./routes/patients'); // new patients router

const app = express();
const PORT = 3000;

// ===== Middleware =====
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
    session({
        secret: process.env.SESSION_SECRET || 'mysecret',
        resave: false,
        saveUninitialized: true,
    })
);

// ===== Serve static files =====
app.use(express.static(path.resolve(__dirname, '../client')));

// ===== Use Routes =====
app.use('/', routes);               // auth routes
app.use('/api', patientsRouter);    // <--- add this line for /api/patients

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
