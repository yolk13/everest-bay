const { initDatabase, getDb, applyMenuUpdate } = require('../db/init');

async function main() {
    await initDatabase({ autoMigrate: false });

    const applied = applyMenuUpdate(true);
    if (!applied) {
        console.error('Database update failed: database-update.sql was not applied.');
        process.exit(1);
    }

    const db = getDb();
    const total = db.queryOne('SELECT COUNT(*) as total FROM menu_items');
    const counts = db.queryAll('SELECT menu_group, COUNT(*) as total FROM menu_items GROUP BY menu_group ORDER BY menu_group');

    console.log(`Applied database-update.sql. ${total ? total.total : 0} menu items now in the database.`);
    for (const row of counts) {
        console.log(`  ${row.menu_group}: ${row.total}`);
    }
}

main().catch(err => {
    console.error('Database update failed:', err);
    process.exit(1);
});
