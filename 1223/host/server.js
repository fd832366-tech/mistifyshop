const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000; // Heroku назначает порт
const JWT_SECRET = process.env.JWT_SECRET || 'mistify_secret_key_2024';

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from root directory
app.use(express.static(path.join(__dirname, '..')));

// Для админ панели
app.use('/admin', express.static(path.join(__dirname, '../admin')));
app.use('/pages', express.static(path.join(__dirname, '../pages')));
app.use('/css', express.static(path.join(__dirname, '../css')));
app.use('/js', express.static(path.join(__dirname, '../js')));

// Настройка загрузки файлов
const storage = multer.memoryStorage(); // Используем memory storage для Heroku
const upload = multer({ storage: storage });

// Файлы базы данных
const DB_FILES = {
    users: path.join(__dirname, 'database/users.json'),
    products: path.join(__dirname, 'database/products.json'), 
    orders: path.join(__dirname, 'database/orders.json'),
    settings: path.join(__dirname, 'database/settings.json')
};

// Создаем папки если их нет
function initFolders() {
    const databaseDir = path.join(__dirname, 'database');
    if (!fs.existsSync(databaseDir)) {
        fs.mkdirSync(databaseDir, { recursive: true });
    }
    
    // Инициализируем базу данных
    Object.values(DB_FILES).forEach(file => {
        if (!fs.existsSync(file)) {
            const initialData = file.includes('users') ? [] : 
                              file.includes('products') ? [] : 
                              file.includes('orders') ? [] : {};
            fs.writeFileSync(file, JSON.stringify(initialData, null, 2));
        }
    });
}

// Чтение из базы
function readDB(file) {
    try {
        const data = fs.readFileSync(DB_FILES[file], 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return file.includes('users') ? [] : {};
    }
}

// Запись в базу
function writeDB(file, data) {
    fs.writeFileSync(DB_FILES[file], JSON.stringify(data, null, 2));
}

// Middleware для проверки JWT токена
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Токен отсутствует' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Неверный токен' });
        }
        req.user = user;
        next();
    });
}

// API Routes

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

// Страница логина
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../pages/login.html'));
});

// Регистрация пользователя
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        const users = readDB('users');
        
        // Проверяем существующего пользователя
        if (users.find(u => u.email === email)) {
            return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
        }
        
        if (users.find(u => u.username === username)) {
            return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
        }

        // Хешируем пароль
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = {
            id: Date.now(),
            username,
            email,
            password: hashedPassword,
            role: 'customer',
            createdAt: new Date().toISOString(),
            isActive: true
        };

        users.push(newUser);
        writeDB('users', users);

        // Создаем JWT токен
        const token = jwt.sign(
            { userId: newUser.id, username: newUser.username, role: newUser.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Регистрация успешна',
            token,
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Вход пользователя
app.post('/api/auth/login', async (req, res) => {
    try {
        const { login, password } = req.body;
        
        const users = readDB('users');
        const user = users.find(u => 
            (u.username === login || u.email === login) && u.isActive
        );

        if (!user) {
            return res.status(400).json({ error: 'Пользователь не найден' });
        }

        // Проверяем пароль
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Неверный пароль' });
        }

        // Создаем JWT токен
        const token = jwt.sign(
            { userId: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Вход успешен',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Получить все товары
app.get('/api/products', (req, res) => {
    const products = readDB('products');
    res.json(products);
});

// Создать заказ
app.post('/api/orders', authenticateToken, (req, res) => {
    try {
        const { items, total, address, phone } = req.body;
        
        const orders = readDB('orders');
        
        const newOrder = {
            id: Date.now(),
            userId: req.user.userId,
            items,
            total: parseFloat(total),
            address,
            phone,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        orders.push(newOrder);
        writeDB('orders', orders);

        res.json({ message: 'Заказ создан', order: newOrder });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при создании заказа' });
    }
});

// Получить заказы пользователя
app.get('/api/orders/my', authenticateToken, (req, res) => {
    const orders = readDB('orders');
    const userOrders = orders.filter(order => order.userId === req.user.userId);
    res.json(userOrders);
});

// Инициализация сервера
initFolders();

// Создаем первого админа если нет пользователей
const users = readDB('users');
if (users.length === 0) {
    bcrypt.hash('admin123', 10).then(hashedPassword => {
        const adminUser = {
            id: 1,
            username: 'admin',
            email: 'admin@mistify.pl',
            password: hashedPassword,
            role: 'admin',
            createdAt: new Date().toISOString(),
            isActive: true
        };
        users.push(adminUser);
        writeDB('users', users);
        console.log('Создан администратор по умолчанию: admin / admin123');
    });
}

app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на порту ${PORT}`);
    console.log(`📧 Админ: admin / admin123`);
    console.log(`👤 Покупатель: customer / customer123`);
});