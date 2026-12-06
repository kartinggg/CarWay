
const Database = require("better-sqlite3");

const db = new Database("carway.db");

// Таблиця автомобілів
db.exec(`
    CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price INTEGER NOT NULL,
        image TEXT
    )
`);

// Таблиця бронювань
db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        car_id INTEGER NOT NULL,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        total_price INTEGER NOT NULL,
        FOREIGN KEY (car_id) REFERENCES cars(id)
    )
`);

console.log("Базу даних CarWay створено!");

const cars = [
    ["Toyota Camry", 1800, "images/toyota-camry.png"],
    ["Volkswagen Tiguan", 2000, "images/volkswagen-tiguan.png"],
    ["BMW 3 Series", 2200, "images/bmw-3-series.png"],
    ["Audi A3 Sportback", 1900, "images/audi-a3-sportback.png"],
    ["Volkswagen Golf", 1500, "images/volkswagen-golf.png"],
    ["Mercedes-Benz C-Class Estate", 2500, "images/mercedes-c-class-estate.png"],
    ["Skoda Octavia", 1500, "images/skoda-octavia.png"],
    ["Toyota RAV4", 2100, "images/toyota-rav4.png"]
];

const insertCar = db.prepare(`
    INSERT INTO cars (name, price, image)
    SELECT ?, ?, ?
    WHERE NOT EXISTS (
        SELECT 1 FROM cars WHERE name = ?
    )
`);

for (const car of cars) {
    insertCar.run(car[0], car[1], car[2], car[0]);
}

console.log("Автомобілі додано до бази даних!");

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log("Таблицю користувачів створено!");

const bookingColumns = db.prepare("PRAGMA table_info(bookings)").all();

if (!bookingColumns.some(column => column.name === "user_id")) {
    db.exec("ALTER TABLE bookings ADD COLUMN user_id INTEGER REFERENCES users(id)");
}

console.log("Зв'язок бронювань із користувачами створено!");

const userColumns = db.prepare("PRAGMA table_info(users)").all();

if (!userColumns.some(column => column.name === "license_number")) {
    db.exec("ALTER TABLE users ADD COLUMN license_number TEXT");
}

console.log("Поле водійського посвідчення створено!");

db.close();
