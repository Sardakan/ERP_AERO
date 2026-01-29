const { Sequelize } = require("sequelize");

// Настройки БД
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASS = process.env.DB_PASS || "";
const DB_NAME = process.env.DB_NAME || "erpaero_db";
const DB_PORT = process.env.DB_PORT || 3306;

const sequelizeInstance = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
	host: DB_HOST,
	port: DB_PORT,
	dialect: "mysql",
	logging: false,
	define: {
		timestamps: true,
		charset: "utf8mb4",
		collate: "utf8mb4_unicode_ci",
	},
	pool: {
		max: 10,
		min: 0,
		acquire: 30000,
		idle: 10000,
	},
});

// === ЗАГРУЗКА МОДЕЛЕЙ ===
const UserModel = require("../models/User")(sequelizeInstance);
const FileModel = require("../models/File")(sequelizeInstance);
const TokenModel = require("../models/Token")(sequelizeInstance);

// === НАСТРОЙКА СВЯЗЕЙ ===
UserModel.hasMany(FileModel, { foreignKey: "userId", as: "files", onDelete: "CASCADE" });
FileModel.belongsTo(UserModel, { foreignKey: "userId", as: "user" });

UserModel.hasMany(TokenModel, { foreignKey: "userId", as: "tokens", onDelete: "CASCADE" });
TokenModel.belongsTo(UserModel, { foreignKey: "userId", as: "user" });

// === ЭКСПОРТ ===
const db = {
	sequelize: sequelizeInstance,
	Sequelize,
	User: UserModel,
	File: FileModel,
	Token: TokenModel,
};

module.exports = db;
