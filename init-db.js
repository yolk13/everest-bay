require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { initDatabase, getDb } = require('./db/init');
const { perthDateISO } = require('./services/time');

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

    const menuItems = [
        { title: 'Everest Fiery Wok Noodles', description: 'Thick hand-pulled noodles tossed with Sichuan peppercorns, charred bok choy, and our secret 12-spice chili oil.', price: 22.00, meal_type: 'main', is_best_seller: 1, sort_order: 0, image_url: '/images/menu-everest-fiery-wok-noodles.jpg' },
        { title: 'Sizzling Cumin Beef', description: 'Flash-fried tenderloin strips marinated in toasted cumin and dry-aged chili flakes.', price: 26.50, meal_type: 'main', is_best_seller: 1, sort_order: 1, image_url: '/images/menu-sizzling-cumin-beef.jpg' },
        { title: 'Salt & Fire Calamari', description: 'Wok-tossed with five-spice sea salt, toasted garlic, and explosive bird\'s eye chili.', price: 19.00, meal_type: 'main', is_best_seller: 0, sort_order: 2, image_url: '/images/menu-salt-fire-calamari.jpg' },
        { title: 'Iron-Pot Potstickers', description: '6pc Pork and ginger dumplings with a crispy lace crust and dark vinegar dip.', price: 14.50, meal_type: 'main', is_best_seller: 0, sort_order: 0, image_url: '/images/menu-iron-pot-potstickers.jpg' },
        { title: 'Smokey Char Siu Wok', description: 'Cantonese BBQ pork, hand-pulled noodles, bok choy, and our secret wok-smoke reduction.', price: 24.00, meal_type: 'main', is_best_seller: 1, sort_order: 3, image_url: '/images/menu-smokey-char-siu-wok.jpg' },
        { title: 'Firecracker Squid', description: 'Salt and pepper tossed squid, dried fire-chillies, spring onions, and citrus splash.', price: 18.00, meal_type: 'main', is_best_seller: 0, sort_order: 4, image_url: '/images/menu-firecracker-squid.jpg' },
        { title: 'Honey Grill Box', description: 'Flame-grilled chicken skewers, jasmine rice, pickled slaw, and burnt honey soy glaze.', price: 28.00, meal_type: 'main', is_best_seller: 0, sort_order: 5, image_url: '/images/menu-honey-grill-box.jpg' },
        { title: 'Mala Stir-Fry', description: 'Sichuan peppercorn, minced wagyu, thick egg noodles, and crispy chili oil numbing spice.', price: 22.00, meal_type: 'main', is_best_seller: 0, sort_order: 6, image_url: '/images/menu-mala-stir-fry.jpg' },
        { title: 'Wok-Fired Breakfast Bowl', description: 'Scrambled eggs, wok-tossed vegetables, and your choice of protein with jasmine rice.', price: 16.00, meal_type: 'breakfast', is_best_seller: 0, sort_order: 0, image_url: '/images/menu-wok-breakfast-bowl.jpg' },
        { title: 'Grilled Bánh Mì', description: 'Crispy pork belly, pickled daikon, fresh herbs, and sriracha aioli on a toasted baguette.', price: 18.50, meal_type: 'main', is_best_seller: 0, sort_order: 1, image_url: '/images/menu-grilled-banh-mi.jpg' },
    ];

    for (const item of menuItems) {
        const dup = db.queryOne('SELECT id, image_url FROM menu_items WHERE title = ?', [item.title]);
        if (!dup) {
            db.run(
                `INSERT INTO menu_items (title, description, price, meal_type, is_best_seller, is_available, image_url, sort_order) VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
                [item.title, item.description, item.price, item.meal_type, item.is_best_seller, item.image_url, item.sort_order]
            );
        } else if (!dup.image_url && item.image_url) {
            db.run('UPDATE menu_items SET image_url = ? WHERE id = ?', [item.image_url, dup.id]);
        }
    }

    const timeSlots = ['18:00', '19:30', '21:00'];
    const today = perthDateISO();
    for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
        const date = new Date(Date.parse(today + 'T00:00:00Z') + dayOffset * 86400000).toISOString().slice(0, 10);
        for (const slot of timeSlots) {
            const existing = db.queryOne('SELECT id FROM reservation_capacity WHERE target_date = ? AND time_slot = ?', [date, slot]);
            if (!existing) {
                const maxAttendees = slot === '19:30' ? 16 : 20;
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
