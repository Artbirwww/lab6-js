const express = require("express");
const db = require("./db");
const UsersRepository = require("./usersRepository");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    second_name TEXT NOT NULL,
    patronymic TEXT,
    email TEXT NOT NULL UNIQUE,
    birthday TEXT,
    current_balance REAL DEFAULT 0
  )`);

  db.get('SELECT COUNT(*) AS count FROM users', (err, row) => {
    if (err) {
      console.error('Ошибка при проверке таблицы users:', err.message);
    } else if (row && row.count === 0) {
      const users = [
        ['Абаскалов', 'Никита', 'Андреевич', 'nikita.abaskalov@example.com', '2006-xx-xx', 432.15],
        ['Баранов', 'Вячеслав', 'Алексеевич', 'vyacheslav.baranov@example.com', '2006-xx-xx', 128.90],
        ['Бахарев', 'Дмитрий', 'Александрович', 'dmitry.bakharev@example.com', '2006-xx-xx', 756.30],
        ['Белоглазов', 'Роман', 'Юрьевич', 'roman.beloglazov@example.com', '2006-06-06', 245.60],
        ['Бирюков', 'Артём', 'Евгеньевич', 'artyom.biryukov@example.com', '2006-06-08', 512.80],
        ['Бурнаков', 'Эдуард', 'Юрьевич', 'eduard.burnakov@example.com', '2006-xx-xх', 89.75],
        ['Гапура', 'Данил', 'Сергеевич', 'danil.gapura@example.com', '2006-xx-xх', 634.20],
        ['Грачева', 'Надежда', 'Евгеньевна', 'nadezhda.gracheva@example.com', '2006-xx-xх', 321.45],
        ['Гришаенкова', 'Дарья', 'Евгеньевна', 'darya.grishaenkova@example.com', '2006-xx-xх', 487.30],
        ['Гришаенкова', 'Кристина', 'Евгеньевна', 'kristina.grishaenkova@example.com', '2006-xx-xх', 912.65],
        ['Груздев', 'Илья', 'Дмитревич', 'ilya.gruzdev@example.com', '2006-xx-xх', 174.25],
        ['Гулевских', 'Валерия', 'Александровна', 'valeriya.gulevskikh@example.com', '2006-xx-xх', 638.90],
        ['Зелеева', 'Елена', 'Олеговна', 'elena.zeleeva@example.com', '2006-xx-xх', 295.40],
        ['Канзычаков', 'Сергей', 'Валерьевич', 'sergey.kanzychakov@example.com', '2006-xx-xх', 783.15],
        ['Костяков', 'Леонид', 'Алексеевич', 'leonid.kostyakov@example.com', '2006-xx-xх', 56.70],
        ['Кужугет', 'Доржу', 'Херелович', 'dorzhu.kuzhuget@example.com', '2006-xx-xх', 409.55],
        ['Луганская', 'Алина', 'Дмитриевна', 'alina.luganskaya@example.com', '2006-xx-xх', 624.80],
        ['Лялюцкий', 'Кирилл', 'Юрьевич', 'kirill.lyalyutsky@example.com', '2006-xx-xх', 871.20],
        ['Наев', 'Максим', 'Вячеславович', 'maksim.naev@example.com', '2006-xx-xх', 342.95],
        ['Пожидаев', 'Андрей', 'Владимирович', 'andrey.pozhidaev@example.com', '2006-xx-xх', 105.30],
        ['Попов', 'Арсений', 'Олегович', 'arseny.popov@example.com', '2006-xx-xх', 697.40],
        ['Сидоров', 'Лев', 'Витальевич', 'lev.sidorov@example.com', '2006-xx-xх', 511.65],
        ['Соловьев', 'Ярослав', 'Игоревич', 'yaroslav.solovyov@example.com', '2006-xx-xх', 238.90],
        ['Субраков', 'Равиль', 'Вячеславович', 'ravil.subrakov@example.com', '2006-xx-xх', 769.10],
        ['Тен', 'Андрей', 'Артёмович', 'andrey.ten@example.com', '2006-xx-xх', 453.75],
        ['Тимашков', 'Иван', 'Васильевич', 'ivan.timashkov@example.com', '2006-xx-xх', 617.20],
        ['Цуднов', 'Ефим', 'Геннадьевич', 'efim.tsudnov@example.com', '2006-xx-xх', 184.55],
        ['Часовников', 'Александр', 'Витальевич', 'aleksandr.chasovnikov@example.com', '2006-xx-xх', 896.40],
        ['Чупраков', 'Данила', 'Николаевич', 'danila.chuprakov@example.com', '2006-xx-xх', 347.85],
        ['Катаев', 'Иван', 'Геннадьевич', 'ivan.kataev@example.com', '2006-xx-xх', 712.30]
      ];

      const insertion = db.prepare(`
        INSERT INTO users (name, second_name, patronymic, email, birthday, current_balance)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      users.forEach(user => {
        insertion.run(user, (err) => {
          if (err) {
            console.error(err.message);
          }
        });
      });

      insertion.finalize();
      console.log('Данные пользователей добавлены');
    }
  });
});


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
  console.log(`Доступные маршруты:`);
  console.log(`   GET    /api/users - все пользователи`);
  console.log(`   GET    /api/users/search?q= - поиск по email`);
  console.log(`   GET    /api/users/:id - пользователь по ID`);
  console.log(`   GET    /api/users/stats - статистика`);
  console.log(`   POST   /api/users - создать пользователя (JSON)`);
  console.log(`   POST   /add-user - создать пользователя (форма)`);
  console.log(`   PUT    /api/users/:id - обновить пользователя`);
  console.log(`   DELETE /api/users/:id - удалить пользователя`);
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