const fs = require('fs');
const path = require('path');
const { initDatabase, getDb, exec } = require('../db/init');

async function main() {
    await initDatabase();

    const sqlPath = path.join(__dirname, '..', 'database-update.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    exec(sql);

    const db = getDb();
    const total = db.queryOne('SELECT COUNT(*) as total FROM menu_items');
    const counts = db.queryAll('SELECT menu_group, COUNT(*) as total FROM menu_items GROUP BY menu_group ORDER BY menu_group');

    console.log(`Applied ${path.basename(sqlPath)}. ${total ? total.total : 0} menu items now in the database.`);
    for (const row of counts) {
        console.log(`  ${row.menu_group}: ${row.total}`);
    }
}

main().catch(err => {
    console.error('Database update failed:', err);
    process.exit(1);
});
