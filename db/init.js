const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'everest-bay.db');
const DB_TMP_PATH = DB_PATH + '.tmp';
const MENU_UPDATE_VERSION = '2026-11-four-menu-import';
const MENU_UPDATE_SQL_PATH = path.join(__dirname, '..', 'database-update.sql');
const MENU_UPDATE_BACKUP_PATH = DB_PATH + '.bak-before-menu-import';
let db = null;

function save() {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_TMP_PATH, buffer);
    fs.renameSync(DB_TMP_PATH, DB_PATH);
}

async function initDatabase({ autoMigrate = true } = {}) {
    const SQL = await initSqlJs();
    if (fs.existsSync(DB_PATH)) {
        const buffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(buffer);
    } else {
        db = new SQL.Database();
    }
    db.run('PRAGMA foreign_keys = ON');
    initSchema();
    if (autoMigrate && applyMenuUpdate()) {
        console.log('Applied menu update ' + MENU_UPDATE_VERSION);
    }
    save();
    return db;
}

function initSchema() {
    db.run(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            name TEXT PRIMARY KEY,
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT CHECK(role IN ('admin', 'staff')) DEFAULT 'staff',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS menu_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            price REAL NOT NULL,
            menu_group TEXT CHECK(menu_group IN ('breakfast', 'lunch_dinner', 'coffee_drinks', 'bar')) NOT NULL,
            category TEXT,
            is_best_seller INTEGER CHECK(is_best_seller IN (0, 1)) DEFAULT 0,
            is_available INTEGER CHECK(is_available IN (0, 1)) DEFAULT 1,
            image_url TEXT,
            sort_order INTEGER DEFAULT 0
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS reservations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            guest_count INTEGER NOT NULL CHECK(guest_count > 0),
            reservation_datetime DATETIME NOT NULL,
            status TEXT CHECK(status IN ('pending', 'confirmed', 'cancelled')) DEFAULT 'pending',
            special_notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            action TEXT NOT NULL,
            ip_address TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS reservation_capacity (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            target_date TEXT NOT NULL,
            time_slot TEXT NOT NULL,
            max_attendees INTEGER NOT NULL DEFAULT 20,
            UNIQUE(target_date, time_slot)
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            is_read INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS gallery_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            caption TEXT,
            image_url TEXT,
            sort_order INTEGER DEFAULT 0,
            is_active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT,
            items TEXT NOT NULL,
            subtotal REAL NOT NULL,
            delivery_fee REAL DEFAULT 5.50,
            total REAL NOT NULL,
            order_type TEXT CHECK(order_type IN ('pickup', 'delivery')) DEFAULT 'delivery',
            payment_method TEXT CHECK(payment_method IN ('cash', 'card')) DEFAULT 'cash',
            payment_status TEXT CHECK(payment_status IN ('unpaid', 'paid', 'refunded')) DEFAULT 'unpaid',
            public_token TEXT,
            status TEXT CHECK(status IN ('pending', 'confirmed', 'cancelled')) DEFAULT 'pending',
            special_notes TEXT,
            delivery_street TEXT,
            delivery_suburb TEXT,
            delivery_postcode TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    try { db.run("ALTER TABLE orders ADD COLUMN delivery_street TEXT"); } catch (e) {}
    try { db.run("ALTER TABLE orders ADD COLUMN delivery_suburb TEXT"); } catch (e) {}
    try { db.run("ALTER TABLE orders ADD COLUMN delivery_postcode TEXT"); } catch (e) {}
    try { db.run("ALTER TABLE orders ADD COLUMN order_type TEXT DEFAULT 'delivery'"); } catch (e) {}
    try { db.run("ALTER TABLE orders ADD COLUMN payment_method TEXT DEFAULT 'cash'"); } catch (e) {}
    try { db.run("ALTER TABLE orders ADD COLUMN payment_status TEXT DEFAULT 'unpaid'"); } catch (e) {}
    try { db.run("ALTER TABLE orders ADD COLUMN public_token TEXT"); } catch (e) {}
    db.run("UPDATE orders SET public_token = lower(hex(randomblob(16))) WHERE public_token IS NULL OR public_token = ''");
    db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_public_token ON orders(public_token)');
    db.run('CREATE INDEX IF NOT EXISTS idx_reservations_datetime ON reservations(reservation_datetime)');
    db.run('CREATE INDEX IF NOT EXISTS idx_reservations_email ON reservations(customer_email)');
    db.run('CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp)');
    migrateMenuGroups();
}

function migrateMenuGroups() {
    const columns = queryAll("PRAGMA table_info(menu_items)");
    if (!columns.length) return;
    const names = columns.map(c => c.name);

    if (names.includes('menu_group')) {
        if (!names.includes('category')) {
            db.run('ALTER TABLE menu_items ADD COLUMN category TEXT');
        }
        return;
    }

    try {
        db.run('BEGIN TRANSACTION');
        db.run('DROP TABLE IF EXISTS menu_items_new');
        db.run(`
            CREATE TABLE menu_items_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                price REAL NOT NULL,
                menu_group TEXT CHECK(menu_group IN ('breakfast', 'lunch_dinner', 'coffee_drinks', 'bar')) NOT NULL,
                category TEXT,
                is_best_seller INTEGER CHECK(is_best_seller IN (0, 1)) DEFAULT 0,
                is_available INTEGER CHECK(is_available IN (0, 1)) DEFAULT 1,
                image_url TEXT,
                sort_order INTEGER DEFAULT 0
            )
        `);
        if (names.includes('meal_type')) {
            db.run(`
                INSERT INTO menu_items_new (id, title, description, price, menu_group, category, is_best_seller, is_available, image_url, sort_order)
                SELECT id, title, description, price,
                    CASE WHEN meal_type = 'breakfast' THEN 'breakfast' ELSE 'lunch_dinner' END,
                    NULL, is_best_seller, is_available, image_url, sort_order
                FROM menu_items
            `);
        }
        db.run('DROP TABLE menu_items');
        db.run('ALTER TABLE menu_items_new RENAME TO menu_items');
        db.run('COMMIT');
    } catch (err) {
        try { db.run('ROLLBACK'); } catch (rollbackErr) {}
        throw err;
    }
}

function hasMigration(name) {
    return !!queryOne('SELECT name FROM schema_migrations WHERE name = ?', [name]);
}

function markMigration(name) {
    db.run('INSERT OR IGNORE INTO schema_migrations (name) VALUES (?)', [name]);
}

function applyMenuUpdate(force = false) {
    if (!force && hasMigration(MENU_UPDATE_VERSION)) return false;
    if (!fs.existsSync(MENU_UPDATE_SQL_PATH)) {
        console.warn('Menu update skipped: ' + MENU_UPDATE_SQL_PATH + ' not found');
        return false;
    }
    if (fs.existsSync(DB_PATH) && !fs.existsSync(MENU_UPDATE_BACKUP_PATH)) {
        fs.copyFileSync(DB_PATH, MENU_UPDATE_BACKUP_PATH);
    }
    db.exec(fs.readFileSync(MENU_UPDATE_SQL_PATH, 'utf8'));
    markMigration(MENU_UPDATE_VERSION);
    save();
    return true;
}

function queryAll(sql, params = []) {
    const stmt = db.prepare(sql);
    if (params.length > 0) stmt.bind(params);
    const results = [];
    while (stmt.step()) {
        results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
}

function queryOne(sql, params = []) {
    const results = queryAll(sql, params);
    return results.length > 0 ? results[0] : null;
}

function run(sql, params = []) {
    const stmt = db.prepare(sql);
    if (params.length > 0) stmt.bind(params);
    stmt.step();
    const lastId = db.exec("SELECT last_insert_rowid() as id")[0]?.values[0][0];
    const changes = db.getRowsModified();
    stmt.free();
    save();
    return { lastInsertRowid: lastId, changes };
}

function exec(sqlText) {
    db.exec(sqlText);
    save();
}

function getDb() {
    return { queryAll, queryOne, run };
}

module.exports = { initDatabase, getDb, exec, applyMenuUpdate, MENU_UPDATE_VERSION };
