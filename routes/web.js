const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const homeController = require('../controllers/homeController');
const menuController = require('../controllers/menuController');
const galleryController = require('../controllers/galleryController');
const orderController = require('../controllers/orderController');
const reservationController = require('../controllers/reservationController');
const adminController = require('../controllers/adminController');
const { requireStaff, requireAdmin } = require('../middleware/auth');
const { validateCsrf } = require('../middleware/csrf');
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many login attempts. Please try again later.'
});

const lookupLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: 'Too many lookup attempts. Please try again later.'
});

const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many messages. Please try again later or call the restaurant.'
});

const imageExtensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const menuUploadDir = path.join(__dirname, '..', 'public', 'uploads', 'menu');
const galleryUploadDir = path.join(__dirname, '..', 'public', 'uploads', 'gallery');
fs.mkdirSync(menuUploadDir, { recursive: true });
fs.mkdirSync(galleryUploadDir, { recursive: true });

const menuStorage = multer.diskStorage({
    destination: menuUploadDir,
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + imageExtensions[file.mimetype]);
    }
});
const galleryStorage = multer.diskStorage({
    destination: galleryUploadDir,
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + imageExtensions[file.mimetype]);
    }
});
const imageFilter = (req, file, cb) => {
    if (imageExtensions[file.mimetype]) {
        cb(null, true);
    } else {
        cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
};

const menuUpload = multer({ storage: menuStorage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: imageFilter });
const galleryUpload = multer({ storage: galleryStorage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: imageFilter });

function handleMulterError(uploadMiddleware) {
    return (req, res, next) => {
        uploadMiddleware(req, res, (err) => {
            if (err) {
                const message = err.code === 'LIMIT_FILE_SIZE'
                    ? 'File is too large. Maximum size is 5MB.'
                    : err.message;
                res.locals.validationErrors = [message];
            }
            next();
        });
    };
}

const adminCsrf = [requireStaff, validateCsrf];

function handleValidation(controllerMethod) {
    return (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.locals.validationErrors = errors.array().map(e => e.msg);
        }
        controllerMethod(req, res);
    };
}

router.get('/', homeController.index);
router.get('/menu', menuController.index);
router.get('/gallery', galleryController.index);
router.get('/order', orderController.index);
router.get('/reservations', reservationController.index);

router.get('/orders', orderController.index);
router.get('/order/tracking/:token', orderController.tracking);
router.get('/reservations/lookup', require('../controllers/selfServiceController').lookupIndex);
router.post('/reservations/lookup', lookupLimiter, validateCsrf, require('../controllers/selfServiceController').lookup);
router.post('/reservations/lookup/cancel/:id', lookupLimiter, validateCsrf, require('../controllers/selfServiceController').cancel);

router.get('/privacy', (req, res) => res.render('privacy', { currentPage: null }));
router.get('/terms', (req, res) => res.render('terms', { currentPage: null }));
router.get('/contact', adminController.contactIndex);
router.post('/contact', contactLimiter, validateCsrf, adminController.contactSend);

router.get('/admin/gatekeep', adminController.gatekeep);
router.post('/admin/login', loginLimiter, validateCsrf, adminController.login);
router.post('/admin/logout', adminCsrf, adminController.logout);
router.get('/admin/dashboard', requireStaff, adminController.dashboard);
router.get('/admin/menu', requireStaff, adminController.menuManager);

router.post('/admin/menu/create', adminCsrf, handleMulterError(menuUpload.single('image')), [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be positive'),
    body('menu_group').isIn(['breakfast', 'lunch_dinner', 'coffee_drinks', 'bar']).withMessage('Invalid menu group'),
    body('category').optional({ nullable: true }).trim().isLength({ max: 100 }).withMessage('Category is too long'),
    body('sort_order').optional().isInt().withMessage('Sort order must be a number')
], handleValidation(adminController.createMenuItem));

router.post('/admin/menu/update/:id', adminCsrf, handleMulterError(menuUpload.single('image')), [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be positive'),
    body('menu_group').isIn(['breakfast', 'lunch_dinner', 'coffee_drinks', 'bar']).withMessage('Invalid menu group'),
    body('category').optional({ nullable: true }).trim().isLength({ max: 100 }).withMessage('Category is too long'),
    body('sort_order').optional().isInt().withMessage('Sort order must be a number')
], handleValidation(adminController.updateMenuItem));

router.post('/admin/menu/delete/:id', adminCsrf, adminController.deleteMenuItem);
router.get('/admin/reservations', requireStaff, adminController.reservationManager);
router.post('/admin/reservations/status/:id', adminCsrf, adminController.reservationManagerStatus);
router.post('/admin/reservation/status/:id', adminCsrf, adminController.updateReservationStatus);
router.get('/admin/capacity', requireStaff, adminController.capacityManager);

router.post('/admin/capacity', adminCsrf, [
    body('date').isISO8601().withMessage('Valid date is required'),
    body('max_18_00').optional().isInt({ min: 1 }).withMessage('Must be positive'),
    body('max_19_30').optional().isInt({ min: 1 }).withMessage('Must be positive'),
    body('max_21_00').optional().isInt({ min: 1 }).withMessage('Must be positive')
], handleValidation(adminController.capacitySave));

router.get('/admin/messages', requireStaff, adminController.contactMessages);
router.get('/admin/gallery', requireStaff, adminController.galleryManager);

router.post('/admin/gallery/upload', adminCsrf, handleMulterError(galleryUpload.single('image')), [
    body('sort_order').optional().isInt().withMessage('Sort order must be a number')
], handleValidation(adminController.galleryUpload));

router.post('/admin/gallery/delete/:id', adminCsrf, adminController.galleryDelete);

router.get('/admin/orders', requireStaff, adminController.orderManager);
router.post('/admin/orders/status/:id', adminCsrf, adminController.orderStatus);
router.post('/admin/orders/payment/:id', adminCsrf, adminController.orderPaymentStatus);

const exportController = require('../controllers/exportController');
router.get('/admin/export/reservations', requireStaff, exportController.exportReservations);
router.get('/admin/export/orders', requireStaff, exportController.exportOrders);
router.get('/admin/export/menu', requireStaff, exportController.exportMenu);

router.get('/admin/users', requireAdmin, adminController.userManager);
router.post('/admin/users/create', requireAdmin, adminCsrf, adminController.userCreate);
router.post('/admin/password', adminCsrf, adminController.changePassword);
router.post('/admin/users/delete/:id', requireAdmin, adminCsrf, adminController.userDelete);

module.exports = router;
