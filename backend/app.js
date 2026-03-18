const express = require('express');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); // ← НОВЫЙ ПАКЕТ ДЛЯ JWT
const cors = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3000;

// Секретный ключ для подписи JWT токенов
const JWT_SECRET = 'your_secret_key_123'; // → Используйте .env в реальном проекте
const ACCESS_EXPIRES_IN = '1h'; // Время жизни access-токена

app.use(cors({
    origin: 'http://localhost:3001',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Middleware для логирования запросов
app.use((req, res, next) => {
    res.on('finish', () => {
        console.log(`[${new Date().toISOString()}][${req.method}] ${res.statusCode} ${req.path}`);
        if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
            console.log('Body:', req.body);
        }
    });
    next();
});

let users = [];
let products = [
    { id: nanoid(6), title: 'Ноутбук', category: 'Электроника', description: 'Мощный ноутбук', price: 50000 },
    { id: nanoid(6), title: 'Телефон', category: 'Электроника', description: 'Смартфон', price: 30000 },
];

// Swagger конфигурация
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API AUTH + JWT + PRODUCTS',
            version: '1.0.0',
            description: 'Практическая работа 8: JWT Auth + Protected Routes',
        },
        servers: [{ url: `http://localhost:${port}`, description: 'Локальный сервер' }],
    },
    apis: ['./app.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - email
 *         - first_name
 *         - last_name
 *       properties:
 *         id:
 *           type: string
 *         email:
 *           type: string
 *         first_name:
 *           type: string
 *         last_name:
 *           type: string
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       required:
 *         - title
 *         - price
 *       properties:
 *         id:
 *           type: string
 *         title:
 *           type: string
 *         category:
 *           type: string
 *         description:
 *           type: string
 *         price:
 *           type: number
 */

// Функция поиска пользователя по email (логин)
function findUserByEmail(email, res) {
    const user = users.find(u => u.email === email.toLowerCase());
    if (!user) {
        res.status(404).json({ error: "Пользователь не найден" });
        return null;
    }
    return user;
}

// Хеширование пароля
async function hashPassword(password) {
    const rounds = 10;
    return bcrypt.hash(password, rounds);
}

// Проверка пароля
async function verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
}

// --- MIDDLEWARE ДЛЯ ПРОВЕРКИ JWT ТОКЕНА ---
function authMiddleware(req, res, next) {
    const authorizationHeader = req.headers.authorization || "";
    
    // Ожидаем формат: Bearer <token>
    const parts = authorizationHeader.split(" ");
    if (parts[0] !== "Bearer" || !parts[1]) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const token = parts[1];

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        // Сохраняем данные токена в req
        req.user = payload; // { sub, email, iat, exp }
        next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - first_name
 *               - last_name
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: ivan@example.com
 *               first_name:
 *                 type: string
 *                 example: Иван
 *               last_name:
 *                 type: string
 *                 example: Иванов
 *               password:
 *                 type: string
 *                 example: qwerty123
 *     responses:
 *       201:
 *         description: Пользователь создан
 */
app.post("/api/auth/register", async (req, res) => {
    const { email, first_name, last_name, password } = req.body;

    if (!email || !first_name || !last_name || !password) {
        return res.status(400).json({ error: "Все поля обязательны" });
    }

    const newUser = {
        id: nanoid(6),
        email: email.toLowerCase(),
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        hashedPassword: await hashPassword(password),
    };

    users.push(newUser);
    res.status(201).json({ id: newUser.id, email: newUser.email, first_name: newUser.first_name, last_name: newUser.last_name });
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход в систему с выдачей JWT токена
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: ivan@example.com
 *               password:
 *                 type: string
 *                 example: qwerty123
 *     responses:
 *       200:
 *         description: Успешная авторизация
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                   description: JWT токен доступа
 *       400:
 *         description: Отсутствуют обязательные поля
 *       401:
 *         description: Неверные учетные данные
 *       404:
 *         description: Пользователь не найден
 */
app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email и пароль обязательны" });
    }

    const user = findUserByEmail(email, res);
    if (!user) return;

    const isAuthenticated = await verifyPassword(password, user.hashedPassword);
    if (isAuthenticated) {
        // Создание JWT access-токена
        const accessToken = jwt.sign(
            { 
                sub: user.id, 
                email: user.email 
            }, 
            JWT_SECRET, 
            { expiresIn: ACCESS_EXPIRES_IN }
        );
        
        res.status(200).json({ accessToken });
    } else {
        res.status(401).json({ error: "not authentethicated" });
    }
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Получение информации о текущем пользователе (защищено)
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Информация о пользователе
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Недоступен токен или он недействителен
 */
app.get("/api/auth/me", authMiddleware, (req, res) => {
    const userId = req.user.sub;
    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }
    res.json({ 
        id: user.id, 
        email: user.email, 
        first_name: user.first_name, 
        last_name: user.last_name 
    });
});

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Список всех товаров (защищено)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *   post:
 *     summary: Создать товар (защищено)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 */
app.get("/api/products", authMiddleware, (req, res) => {
    res.json(products);
});

app.post("/api/products", authMiddleware, (req, res) => {
    const { title, category, description, price } = req.body;
    const newProduct = {
        id: nanoid(6),
        title: title || "",
        category: category || "",
        description: description || "",
        price: Number(price) || 0,
    };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Получить товар по ID (защищено)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *   put:
 *     summary: Обновить товар (защищено)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *   delete:
 *     summary: Удалить товар (защищено)
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 */
app.get("/api/products/:id", authMiddleware, (req, res) => {
    const product = products.find(p => p.id === req.params.id);
    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
});

app.put("/api/products/:id", authMiddleware, (req, res) => {
    const product = products.find(p => p.id === req.params.id);
    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }
    const { title, category, description, price } = req.body;
    if (title !== undefined) product.title = title;
    if (category !== undefined) product.category = category;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    res.json(product);
});

app.delete("/api/products/:id", authMiddleware, (req, res) => {
    const exists = products.some((p) => p.id === req.params.id);
    if (!exists) {
        return res.status(404).json({ error: "Product not found" });
    }
    products = products.filter((u) => u.id !== req.params.id);
    res.status(204).send();
});

// 404 для всех остальных маршрутов
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
});

app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
    console.log(`Swagger UI доступен по адресу http://localhost:${port}/api-docs`);
});