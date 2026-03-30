const db = require("../db")
const jwt = require("jsonwebtoken")
const { hashPassword, comparePassword } = require("../utils/passwordUtil")

const registerAccount = async (acc) => {
    try {
        const emailFromDb = await new Promise((resolve, reject) => {
            db.get("SELECT email FROM users WHERE email = ?", [acc.email], (err, row) => {
                if (err) return reject({ status: 500, message: `error occurred: ${err.message}` })
                resolve(row)
            })
        })
        if (emailFromDb) throw { status: 400, message: "Пользователь с таким email уже существует" };

        const hashedPassword = await hashPassword(acc.password)
        await new Promise((resolve, reject) => {
            db.run(`INSERT INTO users (name, second_name, patronymic, email, password, birthday) VALUES (?, ?, ?, ?, ?, ?)`,
                [acc.name, acc.second_name, acc.patronymic || '', acc.email, hashedPassword, acc.birthday || null], (err) => {
                    if (err) return reject({ status: 500, message: `Ошибка при регистрации: ${err.message}` })
                    resolve()
                }
            )
        })
        return { status: 200, message: "Регистрация прошла успешно" }
    } catch (err) {
        return err
    }
}

module.exports = { registerAccount }