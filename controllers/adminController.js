const fs = require('fs');
const bcrypt = require('bcryptjs');
const path = require('path');
const userModel = require('../models/user');
const menuModel = require('../models/menu');
const reservationModel = require('../models/reservation');
const capacityModel = require('../models/capacity');
const galleryModel = require('../models/gallery');
const auditModel = require('../models/audit');
const contactModel = require('../models/contact');
const emailService = require('../services/email');
const { perthDateISO } = require('../services/time');
const { RESERVATION_SLOTS } = require('../services/hours');

function setFormErrors(res, errors) {
    res.locals.validationErrors = errors;
}

function log(req, action) {
    auditModel.create({ user_id: req.session.userId, action, ip_address: req.ip });
}

function gatekeep(req, res) {
    if (req.session.userId) {
        return res.redirect('/admin/dashboard');
    }
    res.render('admin/login', { error: null });
}

async function login(req, res) {
    const { username, password } = req.body;
    const user = userModel.findByUsername(username);
    if (!user) {
        return res.render('admin/login', { error: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
        return res.render('admin/login', { error: 'Invalid credentials' });
    }
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.role = user.role;
    log(req, 'login');
    res.redirect('/admin/dashboard');
}

function logout(req, res) {
    log(req, 'logout');
    req.session.destroy();
    res.redirect('/admin/gatekeep');
}

function dashboard(req, res) {
    const upcoming = reservationModel.getUpcoming();
    const reservations = upcoming.slice(0, 20);
    const menuCount = menuModel.getAll().length;
    const pendingCount = upcoming.filter(r => r.status === 'pending').length;
    res.render('admin/dashboard', { reservations, menuCount, pendingCount, totalReservations: upcoming.length, currentPage: null });
}

function menuManager(req, res) {
    const page = parseInt(req.query.page) || 1;
    const perPage = 20;
    const { items, total, totalPages } = menuModel.getAllPaginated(page, perPage);
    const errors = res.locals.validationErrors || null;
    delete res.locals.validationErrors;
    res.render('admin/menu-manager', { items, page, totalPages, totalCount: total, editItem: null, currentPage: null, errors });
}

function createMenuItem(req, res) {
    if (res.locals.validationErrors) return menuManager(req, res);
    const { title, description, price, menu_group, category, is_best_seller, is_available, sort_order } = req.body;
    let image_url = null;
    if (req.file) {
        image_url = '/uploads/menu/' + req.file.filename;
    }
    menuModel.create({ title, description, price: parseFloat(price), menu_group, category, is_best_seller: is_best_seller !== undefined ? 1 : 0, is_available: is_available !== undefined ? 1 : 0, image_url, sort_order: parseInt(sort_order || 0) });
    log(req, 'menu_create');
    req.session.flash = { type: 'success', message: 'Menu item created' };
    res.redirect('/admin/menu');
}

function updateMenuItem(req, res) {
    if (res.locals.validationErrors) return menuManager(req, res);
    const { title, description, price, menu_group, category, is_best_seller, is_available, sort_order } = req.body;
    const existing = menuModel.getById(parseInt(req.params.id));
    let image_url = existing ? existing.image_url : null;
    if (req.file) {
        image_url = '/uploads/menu/' + req.file.filename;
    }
    menuModel.update(parseInt(req.params.id), { title, description, price: parseFloat(price), menu_group, category, is_best_seller: is_best_seller !== undefined ? 1 : 0, is_available: is_available !== undefined ? 1 : 0, image_url, sort_order: parseInt(sort_order || 0) });
    log(req, 'menu_update');
    req.session.flash = { type: 'success', message: 'Menu item updated' };
    res.redirect('/admin/menu');
}

function deleteMenuItem(req, res) {
    const item = menuModel.getById(parseInt(req.params.id));
    if (item && item.image_url) {
        const filePath = path.join(__dirname, '..', 'public', item.image_url);
        try { fs.unlinkSync(filePath); } catch (e) { /* file may not exist */ }
    }
    menuModel.remove(parseInt(req.params.id));
    log(req, 'menu_delete');
    req.session.flash = { type: 'success', message: 'Menu item deleted' };
    res.redirect('/admin/menu');
}

function updateReservationStatus(req, res) {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
        req.session.flash = { type: 'error', message: 'Invalid reservation status' };
        return res.redirect('/admin/dashboard');
    }
    reservationModel.updateStatus(parseInt(req.params.id), status);
    log(req, 'reservation_status_' + status);
    if (status === 'confirmed') {
        const reservation = reservationModel.getById(parseInt(req.params.id));
        if (reservation) emailService.sendReservationConfirmation(reservation).catch(() => {});
    }
    req.session.flash = { type: 'success', message: 'Reservation ' + status };
    res.redirect('/admin/dashboard');
}

function reservationManager(req, res) {
    const filter = req.query.filter || 'upcoming';
    const page = parseInt(req.query.page) || 1;
    const perPage = 20;
    let reservations;
    if (filter === 'today') {
        reservations = reservationModel.getToday();
    } else if (filter === 'all') {
        reservations = reservationModel.getAll();
    } else {
        reservations = reservationModel.getUpcoming();
    }
    const totalCount = reservations.length;
    const totalPages = Math.ceil(totalCount / perPage);
    const start = (page - 1) * perPage;
    const paged = reservations.slice(start, start + perPage);
    res.render('admin/reservations', { reservations: paged, filter, page, totalPages, totalCount, currentPage: null });
}

function reservationManagerStatus(req, res) {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
        req.session.flash = { type: 'error', message: 'Invalid reservation status' };
        return res.redirect('/admin/reservations');
    }
    reservationModel.updateStatus(parseInt(req.params.id), status);
    log(req, 'reservation_status_' + status);
    if (status === 'confirmed') {
        const reservation = reservationModel.getById(parseInt(req.params.id));
        if (reservation) emailService.sendReservationConfirmation(reservation).catch(() => {});
    }
    req.session.flash = { type: 'success', message: 'Reservation ' + status };
    res.redirect('/admin/reservations?filter=' + (req.body.return_filter || 'upcoming'));
}

function capacityManager(req, res) {
    const date = req.query.date || perthDateISO();
    const slots = RESERVATION_SLOTS;
    const capacities = slots.map(slot => {
        const cap = capacityModel.getCapacity(date, slot);
        return { time_slot: slot, max_attendees: cap ? cap.max_attendees : 20 };
    });
    const dates = capacityModel.getAllDates();
    const errors = res.locals.validationErrors || null;
    delete res.locals.validationErrors;
    res.render('admin/capacity', { date, capacities, dates, currentPage: null, errors });
}

function capacitySave(req, res) {
    if (res.locals.validationErrors) return capacityManager(req, res);
    const { date } = req.body;
    const slots = RESERVATION_SLOTS;
    for (const slot of slots) {
        const key = 'max_' + slot.replace(':', '_');
        const val = parseInt(req.body[key]);
        if (val && val > 0) {
            capacityModel.setCapacity(date, slot, val);
        }
    }
    log(req, 'capacity_save');
    req.session.flash = { type: 'success', message: 'Capacity saved' };
    res.redirect('/admin/capacity?date=' + date);
}

function galleryManager(req, res) {
    const items = galleryModel.getAll();
    const errors = res.locals.validationErrors || null;
    delete res.locals.validationErrors;
    res.render('admin/gallery', { items, currentPage: null, errors });
}

function galleryUpload(req, res) {
    if (res.locals.validationErrors) return galleryManager(req, res);
    if (!req.file) {
        setFormErrors(res, ['Please select an image file']);
        return galleryManager(req, res);
    }
    const { title, caption, sort_order } = req.body;
    const image_url = '/uploads/gallery/' + req.file.filename;
    galleryModel.create({ title, caption, image_url, sort_order: parseInt(sort_order || 0) });
    log(req, 'gallery_upload');
    req.session.flash = { type: 'success', message: 'Image uploaded' };
    res.redirect('/admin/gallery');
}

function galleryDelete(req, res) {
    const item = galleryModel.getById(parseInt(req.params.id));
    if (item && item.image_url) {
        const filePath = path.join(__dirname, '..', 'public', item.image_url);
        try { fs.unlinkSync(filePath); } catch (e) { /* file may not exist */ }
    }
    galleryModel.remove(parseInt(req.params.id));
    log(req, 'gallery_delete');
    req.session.flash = { type: 'success', message: 'Image deleted' };
    res.redirect('/admin/gallery');
}

function orderManager(req, res) {
    const filter = req.query.filter || 'all';
    const page = parseInt(req.query.page) || 1;
    const perPage = 20;
    let orders;
    const orderModel = require('../models/order');
    if (filter === 'pending') {
        orders = orderModel.getByStatus('pending');
    } else {
        orders = orderModel.getAll();
    }
    const totalCount = orders.length;
    const totalPages = Math.ceil(totalCount / perPage);
    const start = (page - 1) * perPage;
    const paged = orders.slice(start, start + perPage);
    res.render('admin/orders', { orders: paged, filter, page, totalPages, totalCount, currentPage: null });
}

function orderStatus(req, res) {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
        req.session.flash = { type: 'error', message: 'Invalid order status' };
        return res.redirect('/admin/orders');
    }
    const orderModel = require('../models/order');
    orderModel.updateStatus(parseInt(req.params.id), status);
    log(req, 'order_status_' + status);
    const order = orderModel.getById(parseInt(req.params.id));
    if (order) {
        if (status === 'confirmed') emailService.sendOrderConfirmation(order).catch(() => {});
        else emailService.sendOrderStatusUpdate(order, status).catch(() => {});
    }
    req.session.flash = { type: 'success', message: 'Order ' + status };
    res.redirect('/admin/orders');
}

function orderPaymentStatus(req, res) {
    const { payment_status: paymentStatus } = req.body;
    if (!['unpaid', 'paid', 'refunded'].includes(paymentStatus)) {
        req.session.flash = { type: 'error', message: 'Invalid payment status' };
        return res.redirect('/admin/orders');
    }
    const orderModel = require('../models/order');
    orderModel.updatePaymentStatus(parseInt(req.params.id), paymentStatus);
    log(req, 'order_payment_' + paymentStatus);
    req.session.flash = { type: 'success', message: 'Payment marked ' + paymentStatus };
    res.redirect('/admin/orders');
}

function userManager(req, res) {
    const users = userModel.getAll();
    const errors = res.locals.validationErrors || null;
    delete res.locals.validationErrors;
    res.render('admin/users', { users, currentPage: null, errors });
}

function userCreate(req, res) {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
        setFormErrors(res, ['Username, email, and password are required']);
        return userManager(req, res);
    }
    const existing = userModel.findByUsername(username);
    if (existing) {
        setFormErrors(res, ['Username already exists']);
        return userManager(req, res);
    }
    const bcrypt = require('bcryptjs');
    const password_hash = bcrypt.hashSync(password, 12);
    userModel.create({ username, email, password_hash, role: role || 'staff' });
    log(req, 'user_create');
    req.session.flash = { type: 'success', message: 'User created' };
    res.redirect('/admin/users');
}

async function changePassword(req, res) {
    const currentPassword = req.body.current_password || '';
    const newPassword = req.body.new_password || '';
    const confirmPassword = req.body.confirm_password || '';

    if (newPassword.length < 12) {
        req.session.flash = { type: 'error', message: 'New password must be at least 12 characters' };
        return res.redirect('/admin/users');
    }
    if (newPassword !== confirmPassword) {
        req.session.flash = { type: 'error', message: 'New passwords do not match' };
        return res.redirect('/admin/users');
    }
    if (newPassword === currentPassword) {
        req.session.flash = { type: 'error', message: 'Choose a different password' };
        return res.redirect('/admin/users');
    }

    const user = userModel.findByUsername(req.session.username);
    const match = user && await bcrypt.compare(currentPassword, user.password_hash);
    if (!match) {
        req.session.flash = { type: 'error', message: 'Current password is incorrect' };
        return res.redirect('/admin/users');
    }

    userModel.updatePassword(user.id, bcrypt.hashSync(newPassword, 12));
    log(req, 'password_change');
    req.session.flash = { type: 'success', message: 'Password updated' };
    res.redirect('/admin/users');
}

function userDelete(req, res) {
    if (parseInt(req.params.id) === req.session.userId) {
        req.session.flash = { type: 'error', message: 'Cannot delete yourself' };
        return res.redirect('/admin/users');
    }
    userModel.remove(parseInt(req.params.id));
    log(req, 'user_delete');
    req.session.flash = { type: 'success', message: 'User deleted' };
    res.redirect('/admin/users');
}

function contactIndex(req, res) {
    res.render('contact', { currentPage: 'contact', success: null, errors: null });
}

function contactSend(req, res) {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const message = String(req.body.message || '').trim();
    if (!name || !email || !message) {
        return res.render('contact', { currentPage: 'contact', success: null, errors: ['All fields are required'] });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.render('contact', { currentPage: 'contact', success: null, errors: ['Please enter a valid email address'] });
    }
    if (name.length > 100 || message.length > 5000) {
        return res.render('contact', { currentPage: 'contact', success: null, errors: ['Name or message is too long'] });
    }
    contactModel.create({ name, email: email.toLowerCase(), message });
    res.render('contact', { currentPage: 'contact', success: 'Thank you! We\'ll get back to you soon.', errors: null });
}

function contactMessages(req, res) {
    const filter = req.query.filter || 'all';
    const messages = filter === 'unread' ? contactModel.getUnread() : contactModel.getAll();
    res.render('admin/messages', { messages, filter, currentPage: null });
}

module.exports = {
    gatekeep, login, logout, dashboard,
    menuManager, createMenuItem, updateMenuItem, deleteMenuItem,
    updateReservationStatus, reservationManager, reservationManagerStatus,
    capacityManager, capacitySave,
    galleryManager, galleryUpload, galleryDelete,
    orderManager, orderStatus, orderPaymentStatus,
    userManager, userCreate, userDelete, changePassword,
    contactIndex, contactSend, contactMessages
};
