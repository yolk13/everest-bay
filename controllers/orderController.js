const menuModel = require('../models/menu');
const orderModel = require('../models/order');
const { perthHour, formatPerthDateTime } = require('../services/time');

function index(req, res) {
    const hour = perthHour();
    const activeMeal = menuModel.getActiveMealType(hour);
    const items = menuModel.getByMealType(activeMeal);
    const mealLabel = activeMeal === 'breakfast' ? 'Breakfast' : 'Main Menu';
    const configuredFee = parseFloat(process.env.DELIVERY_FEE);
    const fee = Number.isFinite(configuredFee) && configuredFee >= 0 ? configuredFee : 5.50;
    res.render('order', { items, activeMeal, mealLabel, deliveryFee: fee, currentPage: 'order' });
}

function tracking(req, res) {
    const order = orderModel.getByPublicToken(req.params.token);
    if (!order) {
        return res.status(404).render('404', { currentPage: null });
    }
    let items = [];
    try { items = JSON.parse(order.items); } catch (e) { items = []; }
    const createdAtLabel = formatPerthDateTime(order.created_at);
    res.render('order-tracking', { order, items, createdAtLabel, currentPage: null });
}

module.exports = { index, tracking };
