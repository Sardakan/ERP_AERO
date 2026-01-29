const jwt = require("jsonwebtoken");
const { Sequelize, Token, User } = require("../utils/db");
const { generateAccessToken, generateRefreshToken, saveRefreshToken, findValidRefreshToken, revokeRefreshToken } = require("../utils/jwtUtils");

/**
 * [POST] /signin
 * Авторизация: логин + пароль, возвращение пары токенов(access + refresh)
 */
exports.signin = async (req, res) => {
	const { id, password } = req.body;

	if (!id || !password) {
		return res.status(400).json({ error: "Требуются id и пароль" });
	}

	try {
		const user = await User.findOne({ where: { id } });
		if (!user || !(await user.validPassword(password))) {
			return res.status(401).json({ error: "Неверный id или пароль" });
		}

		// Генерация токенов
		const accessToken = generateAccessToken(user.id);
		const refreshToken = generateRefreshToken();

		// Сохраняем refresh токен в БД
		await saveRefreshToken(refreshToken, user.id);

		return res.json({
			accessToken,
			refreshToken,
			expiresIn: parseInt(process.env.JWT_EXPIRES_IN),
		});
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка сервера" });
	}
};

/**
 * [POST] /signin/new_token
 * Обновление access токена по refresh токену
 */
exports.refreshToken = async (req, res) => {
	const { refreshToken } = req.body;

	if (!refreshToken) {
		return res.status(400).json({ error: "Требуется refresh токен" });
	}

	try {
		const tokenRecord = await findValidRefreshToken(refreshToken);
		if (!tokenRecord) {
			return res.status(401).json({ error: "Неверный или просроченный refresh токен" });
		}

		// генерация новых токенов
		const newAccessToken = generateAccessToken(tokenRecord.userId);
		const newRefreshToken = generateRefreshToken();

		// Отзыва старого refresh токена
		await revokeRefreshToken(refreshToken);

		// Сохранение нового refresh токена
		await saveRefreshToken(newRefreshToken, tokenRecord.userId);

		return res.json({
			accessToken: newAccessToken,
			refreshToken: newRefreshToken,
			expiresIn: parseInt(process.env.JWT_EXPIRES_IN),
		});
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка сервера" });
	}
};

//[POST] /signup
//Регистрация нового пользователя

exports.signup = async (req, res) => {
	const { id, password } = req.body;

	if (!id || !password) {
		return res.status(400).json({ error: "Требуются id и пароль" });
	}

	// Проверка на существование пользователя
	const existingUser = await User.findOne({ where: { id } });
	if (existingUser) {
		return res.status(409).json({ error: "Пользователь с таким id уже существует" });
	}

	try {
		const user = await User.create({ id, password });

		// выдача токенов при регистрации
		const accessToken = generateAccessToken(user.id);
		const refreshToken = generateRefreshToken();
		await saveRefreshToken(refreshToken, user.id);

		return res.status(201).json({
			message: "Пользователь успешно зарегистрирован",
			accessToken,
			refreshToken,
			expiresIn: parseInt(process.env.JWT_EXPIRES_IN),
		});
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка сервера" });
	}
};

//[GET] /logout
//Выход - отзыва refresh токена

exports.logout = async (req, res) => {
	const authHeader = req.headers["authorization"];
	const accessToken = authHeader && authHeader.split(" ")[1];

	if (!accessToken) {
		return res.status(401).json({ error: "Токен не предоставлен" });
	}

	try {
		// декодинг токена для получения id пользователя
		const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
		const userId = decoded.id;

		// поиск токена по юзер id
		// поиск непросроченного и неотозванного токена
		const refreshTokenRecord = await Token.findOne({
			where: {
				userId,
				revoked: false,
				expiresAt: { [Sequelize.Op.gt]: new Date() },
			},
			order: [["expiresAt", "DESC"]], // берём самый свежий
		});

		if (refreshTokenRecord) {
			await revokeRefreshToken(refreshTokenRecord.token);
		}

		return res.json({ message: "Вы успешно вышли из системы" });
	} catch (err) {
		if (err.name === "JsonWebTokenError") {
			return res.status(401).json({ error: "Неверный токен" });
		}
		console.error(err);
		return res.status(500).json({ error: "Ошибка сервера" });
	}
};

//[GET] /info
//Возвращает ID текущего пользователя

exports.info = async (req, res) => {
	// если прошел authenticate → req.user доступен
	return res.json({ id: req.user.id });
};
