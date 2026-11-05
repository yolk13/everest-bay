const { getDb } = require('../db/init');

function create({ user_id, action, ip_address }) {
    return getDb().run(
        'INSERT INTO audit_logs (user_id, action, ip_address) VALUES (?, ?, ?)',
        [user_id || null, action, ip_address || null]
    );
}

function getAll(limit = 100) {
    return getDb().queryAll(
        'SELECT a.*, u.username FROM audit_logs a LEFT JOIN users u ON a.user_id = u.id ORDER BY a.timestamp DESC LIMIT ?',
        [limit]
    );
}

module.exports = { create, getAll };
