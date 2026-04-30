const express = require("express");
const path = require("path");
const db = require("./db");
const UsersRepository = require("./usersRepository");
const { registerAccount } = require("./utils/accountService");
const { loginAccount } = require("./utils/loginService");
const { verifyToken } = require("./utils/jwtService");
const { hashPassword } = require("./utils/passwordUtil");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

// Middleware для проверки JWT (как в задании)
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    // Проверяем наличие Bearer токена
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    
    req.user = decoded;
    next();
};

// СТРАНИЦЫ
app.get('/candysweets', (req, res) => {
    res.sendFile(path.join(__dirname, 'candysweets.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'register.html'));
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API Регистрация
app.post('/register', async (req, res) => {
    try {
        const result = await registerAccount(req.body);
        res.status(result.status).json(result);
    } catch (err) {
        res.status(err.status || 500).json(err);
    }
});

// API Логин - ВЫДАЧА JWT ТОКЕНА (как в задании)
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: "Email и пароль обязательны" });
    }
    
    try {
        const result = await loginAccount(email, password);
        res.json({
            token: result.token,
            user: result.user
        });
    } catch (err) {
        res.status(err.status || 401).json({ error: err.message });
    }
});

// ЗАЩИЩЕННЫЙ ENDPOINT (требует JWT)
app.get('/api/protected', authMiddleware, (req, res) => {
    res.json({
        message: "Доступ к защищенным данным разрешен",
        user: req.user,
        time: new Date().toISOString()
    });
});

// БАЗА ДАННЫХ
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        second_name TEXT NOT NULL,
        patronymic TEXT,
        email TEXT NOT NULL UNIQUE,
        birthday TEXT,
        current_balance REAL DEFAULT 0
    )`);

    db.get('SELECT COUNT(*) AS count FROM users', async (err, row) => {
        if (err) {
            console.error('Ошибка при проверке таблицы users:', err.message);
        } else if (row && row.count === 0) {
            const users = [
                ['Абаскалов', 'Никита', 'Андреевич', 'nikita.abaskalov@example.com', '2006-xx-xx', 432.15, 'nikita2006'],
                ['Баранов', 'Вячеслав', 'Алексеевич', 'vyacheslav.baranov@example.com', '2006-xx-xx', 128.90, 'slava123'],
                ['Бахарев', 'Дмитрий', 'Александрович', 'dmitry.bakharev@example.com', '2006-xx-xx', 756.30, 'dima_bah'],
                ['Белоглазов', 'Роман', 'Юрьевич', 'roman.beloglazov@example.com', '2006-06-06', 245.60, 'roman0606'],
                ['Бирюков', 'Артём', 'Евгеньевич', 'artyom.biryukov@example.com', '2006-06-08', 512.80, 'artem_bi'],
                ['Бурнаков', 'Эдуард', 'Юрьевич', 'eduard.burnakov@example.com', '2006-xx-xх', 89.75, 'eduard_b'],
                ['Гапура', 'Данил', 'Сергеевич', 'danil.gapura@example.com', '2006-xx-xх', 634.20, 'danil_g'],
                ['Грачева', 'Надежда', 'Евгеньевна', 'nadezhda.gracheva@example.com', '2006-xx-xх', 321.45, 'nadezhda77'],
                ['Гришаенкова', 'Дарья', 'Евгеньевна', 'darya.grishaenkova@example.com', '2006-xx-xх', 487.30, 'darya_gr'],
                ['Гришаенкова', 'Кристина', 'Евгеньевна', 'kristina.grishaenkova@example.com', '2006-xx-xх', 912.65, 'kristina_g'],
                ['Груздев', 'Илья', 'Дмитревич', 'ilya.gruzdev@example.com', '2006-xx-xх', 174.25, 'ilya_gruz'],
                ['Гулевских', 'Валерия', 'Александровна', 'valeriya.gulevskikh@example.com', '2006-xx-xх', 638.90, 'valeria_g'],
                ['Зелеева', 'Елена', 'Олеговна', 'elena.zeleeva@example.com', '2006-xx-xх', 295.40, 'elena_zel'],
                ['Канзычаков', 'Сергей', 'Валерьевич', 'sergey.kanzychakov@example.com', '2006-xx-xх', 783.15, 'sergey_k'],
                ['Костяков', 'Леонид', 'Алексеевич', 'leonid.kostyakov@example.com', '2006-xx-xх', 56.70, 'leonid_k'],
                ['Кужугет', 'Доржу', 'Херелович', 'dorzhu.kuzhuget@example.com', '2006-xx-xх', 409.55, 'dorju_k'],
                ['Луганская', 'Алина', 'Дмитриевна', 'alina.luganskaya@example.com', '2006-xx-xх', 624.80, 'alina_lug'],
                ['Лялюцкий', 'Кирилл', 'Юрьевич', 'kirill.lyalyutsky@example.com', '2006-xx-xх', 871.20, 'kirill_l'],
                ['Наев', 'Максим', 'Вячеславович', 'maksim.naev@example.com', '2006-xx-xх', 342.95, 'maksim_n'],
                ['Пожидаев', 'Андрей', 'Владимирович', 'andrey.pozhidaev@example.com', '2006-xx-xх', 105.30, 'andrey_p'],
                ['Попов', 'Арсений', 'Олегович', 'arseny.popov@example.com', '2006-xx-xх', 697.40, 'arseny_pop'],
                ['Сидоров', 'Лев', 'Витальевич', 'lev.sidorov@example.com', '2006-xx-xх', 511.65, 'lev_sid'],
                ['Соловьев', 'Ярослав', 'Игоревич', 'yaroslav.solovyov@example.com', '2006-xx-xх', 238.90, 'yaroslav_s'],
                ['Субраков', 'Равиль', 'Вячеславович', 'ravil.subrakov@example.com', '2006-xx-xх', 769.10, 'ravil_sub'],
                ['Тен', 'Андрей', 'Артёмович', 'andrey.ten@example.com', '2006-xx-xх', 453.75, 'andrey_ten'],
                ['Тимашков', 'Иван', 'Васильевич', 'ivan.timashkov@example.com', '2006-xx-xх', 617.20, 'ivan_tim'],
                ['Цуднов', 'Ефим', 'Геннадьевич', 'efim.tsudnov@example.com', '2006-xx-xх', 184.55, 'efim_tsu'],
                ['Часовников', 'Александр', 'Витальевич', 'aleksandr.chasovnikov@example.com', '2006-xx-xх', 896.40, 'alex_chas'],
                ['Чупраков', 'Данила', 'Николаевич', 'danila.chuprakov@example.com', '2006-xx-xх', 347.85, 'danila_ch'],
                ['Катаев', 'Иван', 'Геннадьевич', 'ivan.kataev@example.com', '2006-xx-xх', 712.30, 'ivan_kat']
            ];

            const insertion = db.prepare(`
                INSERT INTO users (name, second_name, patronymic, email, birthday, current_balance, password)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `);

            for (const user of users) {
                const hashedPassword = await hashPassword(user[6]);
                insertion.run([user[0], user[1], user[2], user[3], user[4], user[5], hashedPassword], (err) => {
                    if (err) {
                        console.error(err.message);
                    }
                });
            }

            insertion.finalize();
            console.log('Данные пользователей добавлены');
        }
    });
});

// API маршруты
app.get("/api/users", (req, res) => {
    UsersRepository.getAllUsers((err, result) => {
        if (err) {
            return res.status(500).json({
                error: "Ошибка сервера при получении пользователей",
                details: err.message
            });
        }

        res.json({
            message: result.message,
            count: result.data.length,
            users: result.data
        });
    });
});

app.get('/api/users/search', (req, res) => {
    const query = (req.query.q || '').trim();

    if (!query) {
        return res.status(400).json({
            error: "Параметр 'q' (email для поиска) обязателен"
        });
    }

    UsersRepository.getUsersByEmail(query, (err, result) => {
        if (err) {
            return res.status(500).json({
                error: "Ошибка сервера при поиске пользователей",
                details: err.message
            });
        }

        res.json({
            message: result.message,
            query: query,
            count: result.data.length,
            users: result.data
        });
    });
});

app.get('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: "Некорректный ID пользователя" });
    }

    UsersRepository.getUserById(id, (err, result) => {
        if (err) {
            return res.status(500).json({
                error: "Ошибка сервера при получении пользователя",
                details: err.message
            });
        }

        if (!result.data) {
            return res.status(404).json({ message: result.message });
        }

        res.json(result);
    });
});

app.get('/api/users/stats', (req, res) => {
    UsersRepository.getUsersStats((err, stats) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json({
            message: "Статистика пользователей",
            stats: stats
        });
    });
});

app.post('/api/users', (req, res) => {
    const userData = req.body;

    if (!userData.name || !userData.second_name || !userData.email) {
        return res.status(400).json({
            error: "Имя, фамилия и email обязательны для заполнения"
        });
    }

    UsersRepository.createUser(userData, (err, result) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }

        res.status(201).json({
            message: result.message,
            user: result.data
        });
    });
});

app.post('/add-user', (req, res) => {
    const { name, second_name, patronymic, email, birthday, current_balance } = req.body;

    const userData = {
        name,
        second_name,
        patronymic: patronymic || '',
        email,
        birthday: birthday || null,
        current_balance: parseFloat(current_balance) || 0
    };

    UsersRepository.createUser(userData, (err, result) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }

        res.status(201).json({
            message: result.message,
            user: result.data
        });
    });
});

app.put('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: "Некорректный ID пользователя" });
    }

    UsersRepository.updateUser(id, req.body, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (!result.data) {
            return res.status(404).json({ message: result.message });
        }

        res.json({
            message: result.message,
            user: result.data
        });
    });
});

app.delete('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: "Некорректный ID пользователя" });
    }

    UsersRepository.deleteUser(id, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (!result.success) {
            return res.status(404).json({ message: result.message });
        }

        res.json({
            message: result.message,
            deletedUser: result.deletedUser
        });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log(`Страницы:`);
    console.log(`   Главная: http://localhost:${PORT}/`);
    console.log(`   Логин: http://localhost:${PORT}/login`);
    console.log(`   Регистрация: http://localhost:${PORT}/register`);
    console.log(`   Candy Sweets: http://localhost:${PORT}/candysweets`);
    console.log(``);
    console.log(`API маршруты:`);
    console.log(`   POST   /api/login    - вход (JWT)`);
    console.log(`   GET    /api/protected - защищенный эндпоинт (требует Bearer токен)`);
});

process.on("SIGINT", () => {
    db.close((err) => {
        if (err) {
            console.error("Ошибка при закрытии БД:", err.message);
        }
        console.log("Соединение с базой данных закрыто");
        process.exit(0);
    });
});