const { getDb } = require('../db/init');
const { slotRange } = require('../services/time');

function getCapacity(date, timeSlot) {
    return getDb().queryOne(
        'SELECT * FROM reservation_capacity WHERE target_date = ? AND time_slot = ?',
        [date, timeSlot]
    );
}

function setCapacity(date, timeSlot, maxAttendees) {
    const existing = getCapacity(date, timeSlot);
    if (existing) {
        return getDb().run(
            'UPDATE reservation_capacity SET max_attendees = ? WHERE target_date = ? AND time_slot = ?',
            [maxAttendees, date, timeSlot]
        );
    }
    return getDb().run(
        'INSERT INTO reservation_capacity (target_date, time_slot, max_attendees) VALUES (?, ?, ?)',
        [date, timeSlot, maxAttendees]
    );
}

function getBookedCount(date, timeSlot) {
    const range = slotRange(date, timeSlot, 90);
    const row = getDb().queryOne(
        `SELECT COALESCE(SUM(guest_count), 0) as total FROM reservations
         WHERE reservation_datetime >= ? AND reservation_datetime < ?
         AND status IN ('pending', 'confirmed')`,
        [range.start, range.end]
    );
    return row ? row.total : 0;
}

function getDefaults() {
    return getDb().queryAll('SELECT DISTINCT time_slot, max_attendees FROM reservation_capacity WHERE target_date = ? ORDER BY time_slot ASC', ['default']);
}

function getAllForDate(date) {
    return getDb().queryAll(
        'SELECT * FROM reservation_capacity WHERE target_date = ? ORDER BY time_slot ASC',
        [date]
    );
}

function getAllDates() {
    return getDb().queryAll(
        'SELECT DISTINCT target_date FROM reservation_capacity ORDER BY target_date DESC'
    );
}

module.exports = { getCapacity, setCapacity, getBookedCount, getDefaults, getAllForDate, getAllDates };
