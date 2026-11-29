const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const menuModel = require('../models/menu');
const orderModel = require('../models/order');
const reservationController = require('../controllers/reservationController');
const { perthHour } = require('../services/time');

function deliveryFee() {
    const configured = parseFloat(process.env.DELIVERY_FEE);
    return Number.isFinite(configured) && configured >= 0 ? configured : 5.50;
}

router.get('/menu/active', (req, res) => {
    const requestedGroup = req.query.group;
    let menuGroup;
    if (menuModel.MENU_GROUPS.includes(requestedGroup)) {
        menuGroup = requestedGroup;
    } else {
        const requestedHour = parseInt(req.query.time, 10);
        const hour = Number.isInteger(requestedHour) && requestedHour >= 0 && requestedHour <= 23
            ? requestedHour
            : perthHour();
        menuGroup = menuModel.getActiveMenuGroup(hour);
    }
    const items = menuModel.getByMenuGroup(menuGroup);
    res.json({ menuGroup, items });
});

router.get('/reservations/availability', reservationController.availability);

router.post('/reservations', [
    body('customer_name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('customer_email').trim().isEmail().withMessage('Valid email is required').isLength({ max: 254 }),
    body('customer_phone').trim().notEmpty().withMessage('Phone is required').isLength({ max: 30 }),
    body('guest_count').isInt({ min: 1, max: 20 }).withMessage('Between 1 and 20 guests required'),
    body('reservation_datetime').isISO8601().withMessage('Valid date/time is required'),
    body('special_notes').optional({ nullable: true }).trim().isLength({ max: 500 })
], reservationController.create);

router.post('/orders', [
    body('customer_name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('customer_email').trim().isEmail().withMessage('Valid email is required').isLength({ max: 254 }),
    body('customer_phone').trim().notEmpty().withMessage('Phone is required').isLength({ max: 30 }),
    body('items').isArray({ min: 1, max: 50 }).withMessage('Cart cannot be empty'),
    body('items.*.id').isInt({ min: 1 }).withMessage('Each cart item needs a valid id'),
    body('items.*.qty').isInt({ min: 1, max: 20 }).withMessage('Quantity must be between 1 and 20'),
    body('order_type').optional().isIn(['pickup', 'delivery']),
    body('payment_method').optional().isIn(['cash', 'card']),
    body('special_notes').optional({ nullable: true }).trim().isLength({ max: 500 }),
    body('delivery_street').optional({ nullable: true }).trim().isLength({ max: 160 }),
    body('delivery_suburb').optional({ nullable: true }).trim().isLength({ max: 100 }),
    body('delivery_postcode').optional({ nullable: true }).trim().isLength({ max: 4 })
], (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }

    const orderType = req.body.order_type === 'pickup' ? 'pickup' : 'delivery';
    const paymentMethod = req.body.payment_method === 'card' ? 'card' : 'cash';
    const street = (req.body.delivery_street || '').trim();
    const suburb = (req.body.delivery_suburb || '').trim();
    const postcode = (req.body.delivery_postcode || '').trim();

    if (orderType === 'delivery') {
        if (!street || !suburb || !postcode) {
            return res.status(400).json({ success: false, message: 'Delivery address is required' });
        }
        if (!/^\d{4}$/.test(postcode)) {
            return res.status(400).json({ success: false, message: 'Postcode must be 4 digits' });
        }
    }

    const quantities = new Map();
    for (const line of req.body.items) {
        const id = Number(line.id);
        const qty = Number(line.qty);
        quantities.set(id, (quantities.get(id) || 0) + qty);
    }

    const items = [];
    let subtotal = 0;
    for (const [id, qty] of quantities) {
        if (qty > 20) {
            return res.status(400).json({ success: false, message: 'Maximum quantity per item is 20' });
        }
        const menuItem = menuModel.getById(id);
        if (!menuItem || !menuItem.is_available) {
            return res.status(400).json({ success: false, message: 'One or more items are no longer available' });
        }
        const price = Number(menuItem.price);
        subtotal += price * qty;
        items.push({ id: menuItem.id, name: menuItem.title, price, qty });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const fee = orderType === 'pickup' ? 0 : deliveryFee();
    const total = Math.round((subtotal + fee) * 100) / 100;

    const result = orderModel.create({
        customer_name: req.body.customer_name,
        customer_email: req.body.customer_email,
        customer_phone: req.body.customer_phone,
        items,
        subtotal,
        delivery_fee: fee,
        total,
        order_type: orderType,
        payment_method: paymentMethod,
        special_notes: req.body.special_notes,
        delivery_street: orderType === 'delivery' ? street : null,
        delivery_suburb: orderType === 'delivery' ? suburb : null,
        delivery_postcode: orderType === 'delivery' ? postcode : null
    });

    const emailService = require('../services/email');
    const order = orderModel.getById(result.lastInsertRowid);
    if (order) {
        emailService.sendOrderReceived(order).catch(() => {});
        emailService.sendRestaurantOrder(order).catch(() => {});
    }

    res.status(201).json({
        success: true,
        id: result.lastInsertRowid,
        token: result.publicToken,
        trackingPath: `/order/tracking/${result.publicToken}`,
        message: 'Order placed successfully'
    });
});

module.exports = router;
