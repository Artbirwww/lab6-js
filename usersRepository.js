const db = require("./db");

class UsersRepository {
  static getAllUsers(callback) {
    const sql =
      "SELECT id, name, second_name, patronymic, email, birthday, current_balance FROM users ORDER BY name";

    db.all(sql, [], (err, rows) => {
      if (err) {
        console.error(err.message);
        return callback(err, null);
      }

      if (!rows || rows.length === 0) {
        return callback(null, { message: "Пользователи не найдены", data: [] });
      }

      callback(null, { message: "Пользователи получены", data: rows });
    });
  }

  static getUsersByEmail(emailSubstring, callback) {
    if (!emailSubstring || emailSubstring.trim() === "") {
      return callback(new Error("Email для поиска не может быть пустым"), null);
    }

    const sql =
      "SELECT id, name, second_name, patronymic, email, birthday, current_balance FROM users WHERE email LIKE ? ORDER BY name";
    const pattern = `%${emailSubstring.trim()}%`;

    db.all(sql, [pattern], (err, rows) => {
      if (err) {
        console.error(err.message);
        return callback(err, null);
      }

      if (!rows || rows.length === 0) {
        return callback(null, {
          message: `Пользователи с email, содержащим "${emailSubstring}", не найдены`,
          data: [],
        });
      }

      callback(null, {
        message: `Найдено ${rows.length} пользователей`,
        data: rows,
      });
    });
  }

  static getUserById(id, callback) {
    const sql =
      "SELECT id, name, second_name, patronymic, email, birthday, current_balance FROM users WHERE id = ?";

    db.get(sql, [id], (err, row) => {
      if (err) {
        console.error("Ошибка при получении пользователя по ID:", err.message);
        return callback(err, null);
      }

      if (!row) {
        return callback(null, {
          message: `Пользователь с ID ${id} не найден`,
          data: null,
        });
      }

      callback(null, { message: "Пользователь найден", data: row });
    });
  }

  static createUser(userData, callback) {
    const { name, second_name, patronymic, email, birthday, current_balance } = userData;

    const errors = [];
    if (!name) errors.push("Имя обязательно");
    if (!second_name) errors.push("Фамилия обязательна");
    if (!email) errors.push("Email обязателен");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return callback(new Error("Некорректный формат email"), null);
    }

    const sql = `INSERT INTO users (name, second_name, patronymic, email, birthday, current_balance) 
               VALUES (?, ?, ?, ?, ?, ?)`;

    db.run(
      sql,
      [name, second_name, patronymic, email, birthday, current_balance || 0],
      function (err) {
        if (err) {
          if (err.message.includes("UNIQUE")) {
            return callback(
              new Error("Пользователь с таким email уже существует"),
              null,
            );
          }
          console.error("Ошибка при создании пользователя:", err.message);
          return callback(err, null);
        }

        const newUser = {
          id: this.lastID,
          name,
          second_name,
          patronymic: patronymic || null,
          email,
          birthday: birthday || null,
          current_balance: current_balance || 0,
        };

        callback(null, {
          message: "Пользователь успешно создан",
          data: newUser,
        });
      },
    );
  }

  static updateUser(id, userData, callback) {
    const { name, second_name, patronymic, email, birthday, current_balance } =
      userData;

    this.getUserById(id, (err, result) => {
      if (err) return callback(err, null);
      if (!result.data) {
        return callback(null, {
          message: `Пользователь с ID ${id} не найден`,
          data: null,
        });
      }

      const sql = `UPDATE users 
                 SET name = COALESCE(?, name),
                     second_name = COALESCE(?, second_name),
                     patronymic = COALESCE(?, patronymic),
                     email = COALESCE(?, email),
                     birthday = COALESCE(?, birthday),
                     current_balance = COALESCE(?, current_balance)
                 WHERE id = ?`;

      db.run(
        sql,
        [name, second_name, patronymic, email, birthday, current_balance, id],
        function (err) {
          if (err) {
            if (err.message.includes("UNIQUE")) {
              return callback(
                new Error("Email уже используется другим пользователем"),
                null,
              );
            }
            console.error("Ошибка при обновлении пользователя:", err.message);
            return callback(err, null);
          }

          UsersRepository.getUserById(id, (err, updatedResult) => {
            if (err) return callback(err, null);
            callback(null, {
              message: "Пользователь успешно обновлен",
              data: updatedResult.data,
            });
          });
        },
      );
    });
  }

  static deleteUser(id, callback) {
    const sql = "DELETE FROM users WHERE id = ?";

    db.run(sql, [id], function (err) {
      if (err) {
        console.error("Ошибка при удалении пользователя:", err.message);
        return callback(err, null);
      }

      if (this.changes === 0) {
        return callback(null, {
          message: `Пользователь с ID ${id} не найден`,
          success: false,
        });
      }

      callback(null, {
        message: `Пользователь с ID ${id} успешно удален`,
        success: true,
      });
    });
  }

  static deleteUser(id, callback) {
    this.getUserById(id, (err, result) => {
      if (err) return callback(err, null);
      if (!result.data) {
        return callback(null, {
          message: `Пользователь с ID ${id} не найден`,
          success: false,
        });
      }

      const sql = "DELETE FROM users WHERE id = ?";

      db.run(sql, [id], function (err) {
        if (err) {
          console.error("Ошибка при удалении пользователя:", err.message);
          return callback(err, null);
        }

        callback(null, {
          message: `Пользователь "${result.data.name} ${result.data.second_name}" успешно удален`,
          success: true,
          deletedUser: result.data,
        });
      });
    });
  }

  static getUsersStats(callback) {
    const sql = `SELECT 
                  COUNT(*) as total_users,
                  AVG(current_balance) as avg_balance,
                  SUM(current_balance) as total_balance,
                  MAX(current_balance) as max_balance,
                  MIN(current_balance) as min_balance
                FROM users`;

    db.get(sql, [], (err, stats) => {
      if (err) {
        console.error("Ошибка при получении статистики:", err.message);
        return callback(err, null);
      }

      callback(null, stats);
    });
  }
}

module.exports = UsersRepository;
