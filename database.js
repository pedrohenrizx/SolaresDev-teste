const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data.db');

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        specialization TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS shifts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sector TEXT NOT NULL,
        date TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        user_id INTEGER,
        status TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )`);

    // Seed data
    db.run(`INSERT OR IGNORE INTO users (id, name, role, specialization) VALUES
        (1, 'Admin Gestor', 'admin', NULL),
        (2, 'Dr. João Silva', 'doctor', 'Cardiologia'),
        (3, 'Dra. Maria Souza', 'doctor', 'Pediatria'),
        (4, 'Enf. Carlos Lima', 'nurse', 'UTI')
    `);

    // Seed shifts (some assigned, some available, some pending trade)
    // status: 'assigned', 'available_for_trade', 'unassigned'
    db.run(`INSERT OR IGNORE INTO shifts (id, sector, date, start_time, end_time, user_id, status) VALUES
        (1, 'UTI', '2023-11-01', '08:00', '20:00', 4, 'assigned'),
        (2, 'Emergência', '2023-11-01', '08:00', '20:00', 2, 'assigned'),
        (3, 'Pediatria', '2023-11-02', '20:00', '08:00', 3, 'available_for_trade'),
        (4, 'Centro Cirúrgico', '2023-11-02', '08:00', '20:00', NULL, 'unassigned'),
        (5, 'Emergência', '2023-11-03', '20:00', '08:00', 2, 'assigned')
    `);

    console.log('Database initialized successfully.');
});

db.close();
