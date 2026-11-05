const crypto = require('crypto');
const { getDb } = require('../db/init');

function newPublicToken() {
    return crypto.randomBytes(16).toString('hex');
}

function getAll() {
    return getDb().queryAll('SELECT * FROM orders ORDER BY created_at DESC');
}

function getById(id) {
    return getDb().queryOne('SELECT * FROM orders WHERE id = ?', [id]);
}

function getByPublicToken(token) {
    if (!token || typeof token !== 'string') return null;
    return getDb().queryOne('SELECT * FROM orders WHERE public_token = ?', [token]);
}

function getByStatus(status) {
    return getDb().queryAll('SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC', [status]);
}

function create({ customer_name, customer_email, customer_phone, items, subtotal, delivery_fee, total, special_notes, delivery_street, delivery_suburb, delivery_postcode, order_type, payment_method }) {
    const token = newPublicToken();
    const result = getDb().run(
        `INSERT INTO orders (customer_name, customer_email, customer_phone, items, subtotal, delivery_fee, total, order_type, payment_method, payment_status, public_token, status, special_notes, delivery_street, delivery_suburb, delivery_postcode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', ?, 'pending', ?, ?, ?, ?)`,
        [
            customer_name,
            String(customer_email).trim().toLowerCase(),
            customer_phone || null,
            JSON.stringify(items),
            subtotal,
            typeof delivery_fee !== 'undefined' && delivery_fee !== null ? delivery_fee : 5.50,
            total,
            order_type === 'pickup' ? 'pickup' : 'delivery',
            payment_method === 'card' ? 'card' : 'cash',
            token,
            special_notes || null,
            delivery_street || null,
            delivery_suburb || null,
            delivery_postcode || null
        ]
    );
    return { ...result, publicToken: token };
}

function updateStatus(id, status) {
    return getDb().run('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
}

function updatePaymentStatus(id, status) {
    return getDb().run('UPDATE orders SET payment_status = ? WHERE id = ?', [status, id]);
}

module.exports = { getAll, getById, getByPublicToken, getByStatus, create, updateStatus, updatePaymentStatus };
