const { Parser } = require('json2csv');
const reservationModel = require('../models/reservation');
const menuModel = require('../models/menu');

function exportReservations(req, res) {
    const reservations = reservationModel.getAll();
    const fields = ['id', 'customer_name', 'customer_email', 'customer_phone', 'guest_count', 'reservation_datetime', 'status', 'special_notes', 'created_at'];
    const parser = new Parser({ fields });
    const csv = parser.parse(reservations);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="reservations.csv"');
    res.send(csv);
}

function exportOrders(req, res) {
    const orderModel = require('../models/order');
    const orders = orderModel.getAll().map(o => {
        let itemsStr = '';
        try { const items = JSON.parse(o.items); itemsStr = items.map(i => i.name + ' x' + (i.qty || 1)).join('; '); } catch (e) { itemsStr = o.items; }
        return { ...o, items: itemsStr };
    });
    const fields = ['id', 'customer_name', 'customer_email', 'customer_phone', 'items', 'subtotal', 'delivery_fee', 'total', 'order_type', 'payment_method', 'payment_status', 'status', 'delivery_street', 'delivery_suburb', 'delivery_postcode', 'special_notes', 'created_at'];
    const parser = new Parser({ fields });
    const csv = parser.parse(orders);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
    res.send(csv);
}

function exportMenu(req, res) {
    const items = menuModel.getAll();
    const fields = ['id', 'title', 'description', 'price', 'menu_group', 'category', 'is_best_seller', 'is_available', 'sort_order'];
    const parser = new Parser({ fields });
    const csv = parser.parse(items);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="menu.csv"');
    res.send(csv);
}

module.exports = { exportReservations, exportOrders, exportMenu };