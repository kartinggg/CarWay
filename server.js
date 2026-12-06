
const express = require("express");
const path = require("path");

const Database = require("better-sqlite3");

const bcrypt = require("bcryptjs");
const session = require("express-session");
const crypto = require("crypto");

const db = new Database("carway.db");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Дозволяємо серверу відкривати файли сайту

app.use((req, res, next) => {
    const blockedFiles = [
        "/carway.db",
        "/server.js",
        "/database.js",
        "/check-bookings.js",
        "/package.json",
        "/package-lock.json"
    ];

    const requestedPath = req.path.toLowerCase();

    if (
        blockedFiles.includes(requestedPath) ||
        requestedPath.startsWith("/node_modules/") ||
        requestedPath.startsWith("/.git/") ||
        requestedPath.startsWith("/.env")
    ) {
        return res.sendStatus(403);
    }

    next();
});

app.use(express.static(path.join(__dirname, "public")));


app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/cars", (req, res) => {
    const { start, end } = req.query;

    if (!start && !end) {
        const cars = db.prepare("SELECT * FROM cars").all();
        return res.json(cars);
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
        typeof start !== "string" ||
        typeof end !== "string" ||
        !datePattern.test(start) ||
        !datePattern.test(end) ||
        start >= end
    ) {
        return res.status(400).json({
            error: "Некоректні дати оренди."
        });
    }

    const cars = db.prepare(`
        SELECT * FROM cars
        WHERE id NOT IN (
            SELECT car_id FROM bookings
            WHERE start_date < ?
            AND end_date > ?
        )
    `).all(end, start);

    res.json(cars);
});

app.post("/api/bookings", (req, res) => {
    const { car_id, customer_name, phone, start_date, end_date } = req.body || {};

if (!req.session.userId) {
    return res.status(401).json({
        error: "Для бронювання необхідно увійти в акаунт."
    });
}

    if (
        !Number.isInteger(car_id) ||
        typeof customer_name !== "string" ||
        !customer_name.trim() ||
        typeof phone !== "string" ||
        !phone.trim() ||
        typeof start_date !== "string" ||
        typeof end_date !== "string"
    ) {
        return res.status(400).json({
            error: "Заповніть усі поля бронювання."
        });
    }

    const car = db.prepare(
        "SELECT * FROM cars WHERE id = ?"
    ).get(car_id);

    if (!car) {
        return res.status(404).json({
            error: "Автомобіль не знайдено."
        });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(start_date) || !datePattern.test(end_date)) {
        return res.status(400).json({
            error: "Неправильний формат дат."
        });
    }

    const start = Date.parse(start_date + "T00:00:00Z");
    const end = Date.parse(end_date + "T00:00:00Z");

    const days = (end - start) / 86400000;
    const today = new Date().toISOString().slice(0, 10);

    if (
        !Number.isFinite(days) ||
        days <= 0 ||
        start_date < today ||
        new Date(start).toISOString().slice(0, 10) !== start_date ||
        new Date(end).toISOString().slice(0, 10) !== end_date
    ) {
        return res.status(400).json({
            error: "Перевірте дати бронювання."
        });
    }

    const existingBooking = db.prepare(`
    SELECT id FROM bookings
    WHERE car_id = ?
    AND start_date < ?
    AND end_date > ?
`).get(car_id, end_date, start_date);

if (existingBooking) {
    return res.status(409).json({
        error: "Автомобіль уже заброньовано на вибрані дати."
    });
}
    const total = days * car.price;

   
const result = db.prepare(`
    INSERT INTO bookings
    (car_id, customer_name, phone, start_date, end_date, total_price, user_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
`).run(
    car_id,
    customer_name.trim(),
    phone.trim(),
    start_date,
    end_date,
    total,
    req.session.userId
);


    res.status(201).json({
        id: result.lastInsertRowid.toString(),
        car: car.name,
        name: customer_name.trim(),
        start: start_date,
        end: end_date,
        total: total
    });
});

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password, license_number } = req.body || {};

if (
    typeof license_number !== "string" ||
    license_number.trim().length < 5 ||
    license_number.trim().length > 30
) {
    return res.status(400).json({
        error: "Вкажіть серію та номер водійського посвідчення."
    });
}

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            password.length < 8 ||
            name.length > 100 ||
            email.length > 254 ||
            password.length > 128
        ) {
            return res.status(400).json({
                error: "Вкажіть ім'я, правильний email і пароль від 8 символів."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                error: "Користувач із таким email уже існує."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        
const result = db.prepare(`
    INSERT INTO users (name, email, password_hash, license_number)
    VALUES (?, ?, ?, ?)
`).run(
    name.trim(),
    normalizedEmail,
    passwordHash,
    license_number.trim()
);


        req.session.userId = Number(result.lastInsertRowid);

        res.status(201).json({
            message: "Реєстрація успішна!",
            user: {
                id: Number(result.lastInsertRowid),
                name: name.trim(),
                email: normalizedEmail
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Не вдалося завершити реєстрацію."
        });
    }
});

app.get("/api/me", (req, res) => {
    if (!req.session.userId) {
        return res.json({ user: null });
    }

    const user = db.prepare(
        "SELECT id, name, email FROM users WHERE id = ?"
    ).get(req.session.userId);

    res.json({ user: user || null });
});

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            email.length > 254 ||
            password.length > 128
        ) {
            return res.status(400).json({
                error: "Введіть електронну пошту та пароль."
            });
        }

        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(email.trim().toLowerCase());

        const validPassword = user
            ? await bcrypt.compare(password, user.password_hash)
            : false;

        if (!validPassword) {
            return res.status(401).json({
                error: "Неправильна електронна пошта або пароль."
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    error: "Помилка входу."
                });
            }

            req.session.userId = user.id;

            res.json({
                message: "Вхід успішний!",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Помилка сервера."
        });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                error: "Не вдалося вийти з акаунта."
            });
        }

        res.clearCookie("connect.sid");
        res.json({ message: "Вихід успішний!" });
    });
});

app.get("/api/my-bookings", (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            error: "Спочатку увійдіть в акаунт."
        });
    }

    try {
        const bookings = db.prepare(`
            SELECT
                b.id,
                c.name AS car_name,
                c.image,
                b.start_date,
                b.end_date,
                b.total_price
            FROM bookings b
            JOIN cars c ON c.id = b.car_id
            WHERE b.user_id = ?
            ORDER BY b.id DESC
        `).all(req.session.userId);

        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Не вдалося завантажити бронювання."
        });
    }
});

app.delete("/api/my-bookings/:id", (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            error: "Спочатку увійдіть в акаунт."
        });
    }

    const bookingId = Number(req.params.id);

    if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
        return res.status(400).json({
            error: "Некоректний номер бронювання."
        });
    }

    try {
        const result = db.prepare(`
            DELETE FROM bookings
            WHERE id = ? AND user_id = ?
        `).run(bookingId, req.session.userId);

        if (result.changes === 0) {
            return res.status(404).json({
                error: "Бронювання не знайдено."
            });
        }

        res.json({
            message: "Бронювання успішно скасовано."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Не вдалося скасувати бронювання."
        });
    }
});

app.listen(PORT, () => {
    console.log(`CarWay запущено: http://localhost:${PORT}`);
});
