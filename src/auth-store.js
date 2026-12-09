const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new sqlite3.Database(path.join(dataDir, 'connectsphere.db'));

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        username TEXT PRIMARY KEY,
        password TEXT NOT NULL,
        bio TEXT NOT NULL,
        role TEXT NOT NULL
    )`);
});

function createUser(user) {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO users (username, password, bio, role) VALUES (?, ?, ?, ?)',
            [user.username, user.password, user.bio, user.role || 'user'],
            function onCreate(error) {
                if (error) reject(error);
                else resolve(user);
            }
        );
    });
}

function findUser(username) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE username = ?', [username], (error, user) => {
            if (error) reject(error);
            else resolve(user || null);
        });
    });
}

function listUsers() {
    return new Promise((resolve, reject) => {
        db.all('SELECT username, bio, role FROM users', [], (error, users) => {
            if (error) reject(error);
            else resolve(users || []);
        });
    });
}

module.exports = { createUser, findUser, listUsers };
