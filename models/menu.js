const { getDb } = require('../db/init');

function getAll() {
    return getDb().queryAll('SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC');
}

function getAllPaginated(page = 1, perPage = 20) {
    const offset = (page - 1) * perPage;
    const items = getDb().queryAll('SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC LIMIT ? OFFSET ?', [perPage, offset]);
    const countResult = getDb().queryOne('SELECT COUNT(*) as total FROM menu_items');
    const total = countResult ? countResult.total : 0;
    const totalPages = Math.ceil(total / perPage);
    return { items, total, totalPages };
}

function getByMealType(mealType) {
    return getDb().queryAll('SELECT * FROM menu_items WHERE meal_type = ? AND is_available = 1 ORDER BY sort_order ASC, id ASC', [mealType]);
}

function getActiveMealType(hour) {
    if (hour >= 6 && hour < 11) return 'breakfast';
    return 'main';
}

function getBestSellers() {
    return getDb().queryAll('SELECT * FROM menu_items WHERE is_best_seller = 1 AND is_available = 1 LIMIT 3');
}

function getById(id) {
    return getDb().queryOne('SELECT * FROM menu_items WHERE id = ?', [id]);
}

function create({ title, description, price, meal_type, is_best_seller, is_available, image_url, sort_order }) {
    return getDb().run(
        `INSERT INTO menu_items (title, description, price, meal_type, is_best_seller, is_available, image_url, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, description, price, meal_type, is_best_seller !== undefined ? is_best_seller : 0, is_available !== undefined ? is_available : 1, image_url || null, sort_order || 0]
    );
}

function update(id, { title, description, price, meal_type, is_best_seller, is_available, image_url, sort_order }) {
    return getDb().run(
        `UPDATE menu_items SET title = ?, description = ?, price = ?, meal_type = ?, is_best_seller = ?, is_available = ?, image_url = ?, sort_order = ? WHERE id = ?`,
        [title, description, price, meal_type, is_best_seller !== undefined ? is_best_seller : 0, is_available !== undefined ? is_available : 1, image_url || null, sort_order || 0, id]
    );
}

function remove(id) {
    return getDb().run('DELETE FROM menu_items WHERE id = ?', [id]);
}

module.exports = { getAll, getAllPaginated, getByMealType, getActiveMealType, getBestSellers, getById, create, update, remove };
