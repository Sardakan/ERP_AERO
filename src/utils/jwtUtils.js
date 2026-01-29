const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { Sequelize, Token, User } = require("../utils/db");

if (!process.env.JWT_SECRET) {
	throw new Error("FATAL ERROR: env.JWT_SECRET is not defined");
}

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = parseInt(process.env.JWT_EXPIRES_IN) || 600;
const REFRESH_TOKEN_EXPIRES_IN = parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN) || 86400;

const generateAccessToken = (userId) => {
	return jwt.sign({ id: userId }, JWT_SECRET, {
		expiresIn: parseInt(JWT_EXPIRES_IN),
	});
};

//Генерирует случайный refresh токен (не JWT!)

const generateRefreshToken = () => {
	return crypto.randomBytes(64).toString("hex");
};

const saveRefreshToken = async (token, userId) => {
	const expiresAt = new Date(Date.now() + parseInt(REFRESH_TOKEN_EXPIRES_IN) * 1000);

	return await Token.create({
		token,
		userId,
		expiresAt,
	});
};

const findValidRefreshToken = async (token) => {
	const refreshToken = await Token.findOne({
		where: {
			token,
			revoked: false,
		},
		include: [{ model: User, as: "user" }],
	});

	if (!refreshToken) return null;

	if (refreshToken.expiresAt < new Date()) {
		await refreshToken.update({ revoked: true });
		return null;
	}

	return refreshToken;
};

//Отзывает конкретный refresh токен (например, при logout)

const revokeRefreshToken = async (token) => {
	await Token.update({ revoked: true }, { where: { token } });
};

//Отзывает все refresh токены пользователя (опционально — при выходе со всех устройств)

const revokeAllRefreshTokens = async (userId) => {
	await Token.update({ revoked: true }, { where: { userId } });
};

module.exports = {
	generateAccessToken,
	generateRefreshToken,
	saveRefreshToken,
	findValidRefreshToken,
	revokeRefreshToken,
	revokeAllRefreshTokens,
};
