const fs = require('fs');
const path = require('path');
const items = require('../db/menu-data');

function str(value) {
    if (value === null || value === undefined) return 'NULL';
    return "'" + String(value).replace(/'/g, "''") + "'";
}

function money(value) {
    return Number(value).toFixed(2);
}

const values = items.map(item => `    (${str(item.title)}, ${str(item.description)}, ${money(item.price)}, ${str(item.menu_group)}, ${str(item.category)}, ${item.is_best_seller ? 1 : 0}, 1, NULL, ${item.sort_order})`).join(',\n');

const sql = `-- Everest Bay menu update
-- Generated from db/menu-data.js. Replaces all menu_items with the four menus.
-- Apply on the server with: npm run db:update

BEGIN TRANSACTION;
DROP TABLE IF EXISTS menu_items;
CREATE TABLE menu_items (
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
);

INSERT INTO menu_items (title, description, price, menu_group, category, is_best_seller, is_available, image_url, sort_order) VALUES
${values};

COMMIT;
`;

const outPath = path.join(__dirname, '..', 'database-update.sql');
fs.writeFileSync(outPath, sql, 'utf8');
console.log(`Wrote ${outPath} (${items.length} items).`);
