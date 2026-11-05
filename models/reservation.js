const { getDb } = require('../db/init');
const { perthDateISO, dayRange } = require('../services/time');

function getAll() {
    return getDb().queryAll('SELECT * FROM reservations ORDER BY reservation_datetime DESC');
}

function getPending() {
    return getDb().queryAll("SELECT * FROM reservations WHERE status = 'pending' ORDER BY reservation_datetime ASC");
}

function getUpcoming() {
    const today = dayRange(perthDateISO());
    return getDb().queryAll(
        'SELECT * FROM reservations WHERE reservation_datetime >= ? ORDER BY reservation_datetime ASC',
        [today.start]
    );
}

function getToday() {
    const today = dayRange(perthDateISO());
    return getDb().queryAll(
        'SELECT * FROM reservations WHERE reservation_datetime >= ? AND reservation_datetime < ? ORDER BY reservation_datetime ASC',
        [today.start, today.end]
    );
}

function getByDate(date) {
    const range = dayRange(date);
    return getDb().queryAll(
        'SELECT * FROM reservations WHERE reservation_datetime >= ? AND reservation_datetime < ? ORDER BY reservation_datetime ASC',
        [range.start, range.end]
    );
}

function getByStatus(status) {
    return getDb().queryAll(
        'SELECT * FROM reservations WHERE status = ? ORDER BY reservation_datetime DESC',
        [status]
    );
}

function create({ customer_name, customer_email, customer_phone, guest_count, reservation_datetime, special_notes, status }) {
    return getDb().run(
        `INSERT INTO reservations (customer_name, customer_email, customer_phone, guest_count, reservation_datetime, status, special_notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [customer_name, customer_email, customer_phone, guest_count, reservation_datetime, status === 'confirmed' ? 'confirmed' : 'pending', special_notes || null]
    );
}

function updateStatus(id, status) {
    return getDb().run('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
}

function getByEmail(email) {
    return getDb().queryAll('SELECT * FROM reservations WHERE LOWER(customer_email) = LOWER(?) ORDER BY reservation_datetime DESC', [email]);
}

function getByEmailAndId(email, id) {
    return getDb().queryOne('SELECT * FROM reservations WHERE id = ? AND LOWER(customer_email) = LOWER(?)', [id, email]);
}

function getById(id) {
    return getDb().queryOne('SELECT * FROM reservations WHERE id = ?', [id]);
}

module.exports = { getAll, getPending, getUpcoming, getToday, getByDate, getByStatus, create, updateStatus, getByEmail, getByEmailAndId, getById };
