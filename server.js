const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database('./data.db', (err) => {
    if (err) {
        console.error("Error opening database " + err.message);
    }
});

// GET /api/dashboard - Returns all shifts with user details
app.get('/api/dashboard', (req, res) => {
    const sql = `
        SELECT shifts.*, users.name, users.role, users.specialization
        FROM shifts
        LEFT JOIN users ON shifts.user_id = users.id
        ORDER BY shifts.date, shifts.start_time
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({"error":err.message});
            return;
        }
        res.json({
            "message":"success",
            "data":rows
        });
    });
});

// GET /api/marketplace - Returns shifts available for trade
app.get('/api/marketplace', (req, res) => {
    const sql = `
        SELECT shifts.*, users.name, users.specialization
        FROM shifts
        LEFT JOIN users ON shifts.user_id = users.id
        WHERE shifts.status = 'available_for_trade'
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({"error":err.message});
            return;
        }
        res.json({
            "message":"success",
            "data":rows
        });
    });
});

// POST /api/marketplace/trade - Accepts a trade request
app.post('/api/marketplace/trade', (req, res) => {
    const { shift_id, new_user_id } = req.body;

    // In a real app, check for matching specializations, interjornada of 11h, etc.
    const sql = `UPDATE shifts set user_id = ?, status = 'assigned' WHERE id = ?`;
    db.run(sql, [new_user_id, shift_id], function(err) {
        if (err) {
            res.status(400).json({"error":err.message});
            return;
        }
        res.json({
            "message": "success",
            "data": { shift_id, new_user_id }
        });
    });
});

// GET /api/profile/:id - Returns shifts for a specific professional
app.get('/api/profile/:id', (req, res) => {
    const sql = `
        SELECT * FROM shifts
        WHERE user_id = ?
        ORDER BY date, start_time
    `;
    db.all(sql, [req.params.id], (err, rows) => {
        if (err) {
            res.status(400).json({"error":err.message});
            return;
        }
        res.json({
            "message":"success",
            "data":rows
        });
    });
});

app.listen(port, () => {
    console.log("Server running on http://localhost:" + port);
});
