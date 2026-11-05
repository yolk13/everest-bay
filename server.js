require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const webRoutes = require('./routes/web');
const apiRoutes = require('./routes/api');
const { csrfProtection } = require('./middleware/csrf');
const { initDatabase } = require('./db/init');
const time = require('./services/time');

if (!process.env.SESSION_SECRET) {
    console.error('FATAL: SESSION_SECRET environment variable is required');
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const SESSION_DIR = path.join(__dirname, 'sessions');
fs.mkdirSync(SESSION_DIR, { recursive: true });

app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.formatPerthDateTime = time.formatPerthDateTime;
app.locals.formatPerthDate = time.formatPerthDate;
app.locals.formatPerthTime = time.formatPerthTime;

const canonicalHost = (process.env.CANONICAL_HOST || '').toLowerCase();
if (canonicalHost) {
    app.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const host = (req.get('host') || '').split(':')[0].toLowerCase();
        const forwardedProto = (req.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
        const isSecure = req.secure || forwardedProto === 'https';
        if (host !== canonicalHost || (IS_PRODUCTION && !isSecure)) {
            return res.redirect(301, `https://${canonicalHost}${req.originalUrl}`);
        }
        next();
    });
}

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "cdn.tailwindcss.com"],
            scriptSrcAttr: ["'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", "fonts.googleapis.com"],
            fontSrc: ["'self'", "fonts.gstatic.com", "fonts.googleapis.com"],
            imgSrc: ["'self'", "data:"],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            frameAncestors: ["'none'"],
            upgradeInsecureRequests: IS_PRODUCTION ? [] : null
        }
    }
}));
app.use(compression());

app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public'), {
    maxAge: IS_PRODUCTION ? '7d' : 0
}));

app.use(session({
    name: 'everest.sid',
    store: new FileStore({
        path: SESSION_DIR,
        ttl: 8 * 60 * 60,
        reapInterval: 60 * 60,
        retries: 0,
        logFn: () => {}
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: IS_PRODUCTION,
        maxAge: 8 * 60 * 60 * 1000
    }
}));

app.use(csrfProtection);
app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    res.locals.noindex = req.path.startsWith('/admin') || req.path.startsWith('/order/tracking');
    next();
});

app.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.use((req, res, next) => {
    res.locals.flash = req.session.flash || null;
    delete req.session.flash;
    next();
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', apiLimiter);
app.use('/api/v1/orders', rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many order attempts. Please call the restaurant.'
}));
app.use('/api/v1/reservations', rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many booking attempts. Please try again later.'
}));

app.use('/', webRoutes);
app.use('/api/v1', apiRoutes);

app.use((req, res) => {
    res.status(404).render('404', { currentPage: null });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    if (res.headersSent) return next(err);
    res.status(500).render('500', { currentPage: null });
});

initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Everest Bay running on http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});
