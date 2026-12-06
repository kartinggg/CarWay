
const Database = require("better-sqlite3");

const db = new Database("carway.db");

const bookings = db.prepare(`
    SELECT
        bookings.id,
        cars.name AS car,
        bookings.customer_name,
        bookings.start_date,
        bookings.end_date,
        bookings.total_price
    FROM bookings
    JOIN cars ON bookings.car_id = cars.id
`).all();

console.table(bookings);

db.close();
