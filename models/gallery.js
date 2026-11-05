const { getDb } = require('../db/init');

function getAll() {
    return getDb().queryAll('SELECT * FROM gallery_items ORDER BY sort_order ASC, id DESC');
}

function getActive() {
    return getDb().queryAll("SELECT * FROM gallery_items WHERE is_active = 1 ORDER BY sort_order ASC, id DESC");
}

function getById(id) {
    return getDb().queryOne('SELECT * FROM gallery_items WHERE id = ?', [id]);
}

function create({ title, caption, image_url, sort_order }) {
    return getDb().run(
        'INSERT INTO gallery_items (title, caption, image_url, sort_order) VALUES (?, ?, ?, ?)',
        [title || null, caption || null, image_url || null, sort_order || 0]
    );
}

function update(id, { title, caption, image_url, sort_order, is_active }) {
    return getDb().run(
        'UPDATE gallery_items SET title = ?, caption = ?, image_url = ?, sort_order = ?, is_active = ? WHERE id = ?',
        [title || null, caption || null, image_url, sort_order || 0, is_active !== undefined ? is_active : 1, id]
    );
}

function remove(id) {
    return getDb().run('DELETE FROM gallery_items WHERE id = ?', [id]);
}

module.exports = { getAll, getActive, getById, create, update, remove };
