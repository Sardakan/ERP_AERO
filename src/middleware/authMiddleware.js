const jwt = require("jsonwebtoken");
const { Sequelize, Token, User } = require("../utils/db");
const { JWT_SECRET } = process.env;

/**
 * Middleware: проверка токена
 */
const authenticate = async (req, res, next) => {
	const authHeader = req.headers["authorization"];
	const token = authHeader && authHeader.split(" ")[1];

	if (!token) {
		return res.status(401).json({ error: "Требуется токен доступа" });
	}

	try {
		// 1. Верифицируем JWT
		const decoded = jwt.verify(token, JWT_SECRET);

		// 2. Проверяем, существует ли пользователь
		const user = await User.findByPk(decoded.id);
		if (!user) {
			return res.status(401).json({ error: "Пользователь не найден" });
		}

		// 3. Добавляем пользователя в запрос
		req.user = user;
		next();
	} catch (err) {
		if (err.name === "TokenExpiredError") {
			return res.status(401).json({ error: "Токен истёк, используйте refresh" });
		}
		return res.status(401).json({ error: "Неверный токен" });
	}
};

module.exports = { authenticate };
