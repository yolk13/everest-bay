const { getDb } = require('../db/init');

function getAll() {
    return getDb().queryAll('SELECT id, username, email, role, created_at FROM users ORDER BY id ASC');
}

function getById(id) {
    return getDb().queryOne('SELECT id, username, email, role, created_at FROM users WHERE id = ?', [id]);
}

function findByUsername(username) {
    return getDb().queryOne('SELECT * FROM users WHERE username = ?', [username]);
}

function create({ username, email, password_hash, role }) {
    return getDb().run(
        `INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)`,
        [username, email, password_hash, role || 'staff']
    );
}

function update(id, { email, role, password_hash }) {
    if (password_hash) {
        return getDb().run(
            'UPDATE users SET email = ?, role = ?, password_hash = ? WHERE id = ?',
            [email, role, password_hash, id]
        );
    }
    return getDb().run(
        'UPDATE users SET email = ?, role = ? WHERE id = ?',
        [email, role, id]
    );
}

function updatePassword(id, password_hash) {
    return getDb().run('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, id]);
}

function remove(id) {
    return getDb().run('DELETE FROM users WHERE id = ?', [id]);
}

module.exports = { getAll, getById, findByUsername, create, update, updatePassword, remove };
