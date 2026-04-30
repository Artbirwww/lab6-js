const jwt = require("jsonwebtoken");
const SECRET_KEY = process.env.SECRET_KEY || "my-secret-key-2024";

const verifyToken = (token) => {
    try {
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
        return jwt.verify(cleanToken, SECRET_KEY);
    } catch (err) {
        return null;
    }
};

module.exports = { verifyToken };