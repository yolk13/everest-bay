const { getDb } = require('../db/init');

const MENU_GROUPS = ['breakfast', 'lunch_dinner', 'coffee_drinks', 'bar'];

const MENU_GROUP_LABELS = {
    breakfast: 'Breakfast',
    lunch_dinner: 'Lunch & Dinner',
    coffee_drinks: 'Coffee, Tea & Cold Drinks',
    bar: 'Bar & Drinks'
};

function getAll() {
    return getDb().queryAll('SELECT * FROM menu_items ORDER BY menu_group ASC, sort_order ASC, id ASC');
}

function getAllPaginated(page = 1, perPage = 20) {
    const offset = (page - 1) * perPage;
    const items = getDb().queryAll('SELECT * FROM menu_items ORDER BY menu_group ASC, sort_order ASC, id ASC LIMIT ? OFFSET ?', [perPage, offset]);
    const countResult = getDb().queryOne('SELECT COUNT(*) as total FROM menu_items');
    const total = countResult ? countResult.total : 0;
    const totalPages = Math.ceil(total / perPage);
    return { items, total, totalPages };
}

function getByMenuGroup(menuGroup) {
    return getDb().queryAll('SELECT * FROM menu_items WHERE menu_group = ? AND is_available = 1 ORDER BY sort_order ASC, id ASC', [menuGroup]);
}

function getCategories(menuGroup) {
    return getDb().queryAll(
        'SELECT category, MIN(sort_order) as first_order FROM menu_items WHERE menu_group = ? AND is_available = 1 GROUP BY category ORDER BY first_order ASC',
        [menuGroup]
    ).map(row => row.category).filter(Boolean);
}

function getActiveMenuGroup(hour) {
    if (hour >= 6 && hour < 11) return 'breakfast';
    return 'lunch_dinner';
}

function getBestSellers() {
    return getDb().queryAll('SELECT * FROM menu_items WHERE is_best_seller = 1 AND is_available = 1 LIMIT 3');
}

function getById(id) {
    return getDb().queryOne('SELECT * FROM menu_items WHERE id = ?', [id]);
}

function create({ title, description, price, menu_group, category, is_best_seller, is_available, image_url, sort_order }) {
    return getDb().run(
        `INSERT INTO menu_items (title, description, price, menu_group, category, is_best_seller, is_available, image_url, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, description, price, menu_group, category || null, is_best_seller !== undefined ? is_best_seller : 0, is_available !== undefined ? is_available : 1, image_url || null, sort_order || 0]
    );
}

function update(id, { title, description, price, menu_group, category, is_best_seller, is_available, image_url, sort_order }) {
    return getDb().run(
        `UPDATE menu_items SET title = ?, description = ?, price = ?, menu_group = ?, category = ?, is_best_seller = ?, is_available = ?, image_url = ?, sort_order = ? WHERE id = ?`,
        [title, description, price, menu_group, category || null, is_best_seller !== undefined ? is_best_seller : 0, is_available !== undefined ? is_available : 1, image_url || null, sort_order || 0, id]
    );
}

function remove(id) {
    return getDb().run('DELETE FROM menu_items WHERE id = ?', [id]);
}

module.exports = {
    MENU_GROUPS,
    MENU_GROUP_LABELS,
    getAll,
    getAllPaginated,
    getByMenuGroup,
    getCategories,
    getActiveMenuGroup,
    getBestSellers,
    getById,
    create,
    update,
    remove
};
