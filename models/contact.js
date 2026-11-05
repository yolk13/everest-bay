const { getDb } = require('../db/init');

function getAll(order = 'DESC') {
    return getDb().queryAll(`SELECT * FROM contact_messages ORDER BY created_at ${order === 'ASC' ? 'ASC' : 'DESC'}`);
}

function getUnread() {
    return getDb().queryAll("SELECT * FROM contact_messages WHERE is_read = 0 ORDER BY created_at DESC");
}

function create({ name, email, message }) {
    return getDb().run(
        'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
        [name, email, message]
    );
}

function markRead(id) {
    return getDb().run('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [id]);
}

module.exports = { getAll, getUnread, create, markRead };
