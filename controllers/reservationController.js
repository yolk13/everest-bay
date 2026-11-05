const reservationModel = require('../models/reservation');
const capacityModel = require('../models/capacity');
const { validationResult } = require('express-validator');
const { parsePerthLocal, perthDateISO, perthTime } = require('../services/time');

function index(req, res) {
    res.render('reservations', { currentPage: 'reservations', todayISO: perthDateISO() });
}

function create(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }

    const dt = parsePerthLocal(req.body.reservation_datetime);
    if (isNaN(dt.getTime())) {
        return res.status(400).json({ success: false, errors: [{ msg: 'Invalid date/time format' }] });
    }
    const now = new Date();
    if (dt.getTime() < now.getTime() - 30 * 60 * 1000) {
        return res.status(400).json({ success: false, errors: [{ msg: 'Reservation date/time cannot be in the past' }] });
    }

    const date = perthDateISO(dt);
    const time = perthTime(dt);
    const hour = Number(time.slice(0, 2));
    if (hour < 6 || hour > 22) {
        return res.status(400).json({ success: false, errors: [{ msg: 'Reservations are available between 6:00am and 10:00pm' }] });
    }

    const cap = capacityModel.getCapacity(date, time);
    const maxAttendees = cap ? cap.max_attendees : 20;
    const booked = capacityModel.getBookedCount(date, time);
    const guestCount = parseInt(req.body.guest_count, 10);

    if (booked + guestCount > maxAttendees) {
        const remaining = maxAttendees - booked;
        return res.status(409).json({
            success: false,
            message: `Only ${remaining} spot${remaining === 1 ? '' : 's'} remaining for this time slot.`,
            remaining
        });
    }

    const result = reservationModel.create({
        customer_name: req.body.customer_name,
        customer_email: String(req.body.customer_email).trim().toLowerCase(),
        customer_phone: req.body.customer_phone,
        guest_count: guestCount,
        reservation_datetime: dt.toISOString(),
        special_notes: req.body.special_notes,
        status: 'confirmed'
    });

    const emailService = require('../services/email');
    const reservation = reservationModel.getById(result.lastInsertRowid);
    if (reservation) {
        emailService.sendReservationConfirmation(reservation).catch(() => {});
        emailService.sendRestaurantReservation(reservation).catch(() => {});
    }

    res.status(201).json({
        success: true,
        id: result.lastInsertRowid,
        message: 'Reservation confirmed'
    });
}

function availability(req, res) {
    const { date, time } = req.query;
    if (!date || !time) {
        return res.status(400).json({ success: false, message: 'date and time query params required' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
        return res.status(400).json({ success: false, message: 'Invalid date or time format' });
    }
    const cap = capacityModel.getCapacity(date, time);
    const maxAttendees = cap ? cap.max_attendees : 20;
    const booked = capacityModel.getBookedCount(date, time);
    const remaining = Math.max(0, maxAttendees - booked);
    res.json({ max: maxAttendees, booked, remaining, full: remaining === 0 });
}

module.exports = { index, create, availability };
