require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { initDatabase, getDb } = require('./db/init');
const { perthDateISO } = require('./services/time');
const { RESERVATION_SLOTS } = require('./services/hours');

async function seed() {
    await initDatabase();
    const db = getDb();

    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@everestbay.online';
    const existing = db.queryOne('SELECT id FROM users WHERE username = ?', [adminUsername]);
    let generatedPassword = null;
    if (!existing) {
        const adminPassword = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url') + '!Aa1';
        generatedPassword = process.env.ADMIN_PASSWORD ? null : adminPassword;
        const hashedPassword = bcrypt.hashSync(adminPassword, 12);
        db.run(`INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)`,
            [adminUsername, adminEmail, hashedPassword, 'admin']);
    } else if (process.env.ADMIN_PASSWORD) {
        db.run("UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?",
            [bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12), existing.id]);
        console.log('Admin password reset for ' + adminUsername + ' from ADMIN_PASSWORD');
    }

    const menuItems = require('./db/menu-data');

    const existingMenu = db.queryOne('SELECT COUNT(*) as total FROM menu_items');
    if (!existingMenu || existingMenu.total === 0) {
        for (const item of menuItems) {
            db.run(
                `INSERT INTO menu_items (title, description, price, menu_group, category, is_best_seller, is_available, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, 1, NULL, ?)`,
                [item.title, item.description, item.price, item.menu_group, item.category, item.is_best_seller, item.sort_order]
            );
        }
        console.log(`Seeded ${menuItems.length} menu items.`);
    } else {
        console.log('Menu already has items; skipping menu seed. Run "npm run db:update" to replace it with the latest menu.');
    }

    const timeSlots = RESERVATION_SLOTS;
    const today = perthDateISO();
    for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
        const date = new Date(Date.parse(today + 'T00:00:00Z') + dayOffset * 86400000).toISOString().slice(0, 10);
        for (const slot of timeSlots) {
            const existing = db.queryOne('SELECT id FROM reservation_capacity WHERE target_date = ? AND time_slot = ?', [date, slot]);
            if (!existing) {
                const maxAttendees = slot === '18:30' ? 16 : 20;
                db.run('INSERT INTO reservation_capacity (target_date, time_slot, max_attendees) VALUES (?, ?, ?)', [date, slot, maxAttendees]);
            }
        }
    }

    const gallerySeed = [
        { title: 'Wok Fired', caption: 'Flames and steam on the Jurien Bay wok line', sort_order: 0, image_url: '/images/gallery-wok-kitchen.jpg' },
        { title: 'Coastal Platter', caption: 'Grilled seafood with charred lime', sort_order: 1, image_url: '/images/gallery-seafood-grill.jpg' },
        { title: 'The Dining Room', caption: 'Warm timber, teal accents and low light', sort_order: 2, image_url: '/images/gallery-dining-room.jpg' },
    ];
    for (const g of gallerySeed) {
        const dup = db.queryOne('SELECT id, image_url FROM gallery_items WHERE title = ?', [g.title]);
        if (!dup) {
            db.run('INSERT INTO gallery_items (title, caption, sort_order, image_url) VALUES (?, ?, ?, ?)',
                [g.title, g.caption, g.sort_order, g.image_url]);
        } else if (!dup.image_url) {
            db.run('UPDATE gallery_items SET image_url = ? WHERE id = ?', [g.image_url, dup.id]);
        }
    }

    console.log('Database seeded successfully!');
    if (generatedPassword) {
        console.log('Admin login: ' + adminUsername + ' / ' + generatedPassword);
        console.log('Store this password now. It will not be shown again.');
    } else if (!existing) {
        console.log('Admin login: ' + adminUsername + ' (password from ADMIN_PASSWORD)');
    }
}

seed().catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
});
