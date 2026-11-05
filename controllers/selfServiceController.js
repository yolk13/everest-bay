const reservationModel = require('../models/reservation');
const auditModel = require('../models/audit');

function lookupIndex(req, res) {
    res.render('reservations-lookup', { currentPage: null, results: null, error: null, success: null, searchEmail: '', searchId: '' });
}

function lookup(req, res) {
    const email = (req.body.email || '').trim().toLowerCase();
    const refId = (req.body.reference_id || '').trim();

    if (!email || !refId) {
        return res.render('reservations-lookup', { currentPage: null, results: null, error: 'Please enter both your email and reference number.', success: null, searchEmail: email, searchId: refId });
    }

    const reservation = reservationModel.getByEmailAndId(email, parseInt(refId, 10));
    const results = reservation ? [reservation] : [];

    res.render('reservations-lookup', { currentPage: null, results: results.length > 0 ? results : null, error: results.length === 0 ? 'No reservation found for that email and reference number.' : null, success: null, searchEmail: email, searchId: refId });
}

function cancel(req, res) {
    const id = parseInt(req.params.id);
    const email = (req.body.email || '').trim().toLowerCase();

    const reservation = reservationModel.getByEmailAndId(email, id);
    if (!reservation) {
        return res.render('reservations-lookup', { currentPage: null, results: null, error: 'Reservation not found or email does not match.', success: null, searchEmail: email, searchId: '' });
    }
    if (reservation.status === 'cancelled') {
        return res.render('reservations-lookup', { currentPage: null, results: null, error: 'This reservation is already cancelled.', success: null, searchEmail: email, searchId: '' });
    }

    reservationModel.updateStatus(id, 'cancelled');
    const results = reservationModel.getByEmail(email);
    res.render('reservations-lookup', { currentPage: null, results, error: null, success: 'Reservation #' + id + ' has been cancelled.', searchEmail: email, searchId: '' });
}

module.exports = { lookupIndex, lookup, cancel };