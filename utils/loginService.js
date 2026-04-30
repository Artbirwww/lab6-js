const db = require("../db");
const { comparePassword } = require("./passwordUtil");
const jwt = require("jsonwebtoken");

const SECRET_KEY = "my-secret-key";

const loginAccount = async (email, pass) => {
    return new Promise((resolve, reject) => {
        db.get("SELECT * FROM users WHERE email = ?", [email], async (err, account) => {
            if (err) return reject({ status: 500, message: `error occurred: ${err.message}` });
            if (!account) return reject({ status: 400, message: 'Invalid credentials' });

            const isMatch = await comparePassword(pass, account.password);
            if (!isMatch) return reject({ status: 400, message: 'Invalid credentials' });

            const token = "Bearer " + jwt.sign({ id: account.id, email: account.email }, SECRET_KEY, { expiresIn: '1h' });
            resolve({ status: 200, token: token, user: { id: account.id, email: account.email, name: account.name, second_name: account.second_name } });
        });
    });
};

module.exports = { loginAccount };