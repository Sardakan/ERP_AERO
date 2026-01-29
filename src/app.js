require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./utils/db");

// Подключаем маршруты
const authRoutes = require("./routes/authRoutes");
const fileRoutes = require("./routes/fileRoutes");

const app = express();

// Настройка CORS — разрешаем все домены
app.use(cors());

// Парсим JSON и файлы
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static("uploads")); // Для доступа к файлам

// Подключаем маршруты
app.use("/api", authRoutes);
app.use("/api", fileRoutes);

// Проверка подключения к БД и запуск сервера
async function startServer() {
	let retries = 5;
	while (retries) {
		try {
			await db.sequelize.authenticate();
			console.log("Подключение к БД успешно");
			break;
		} catch (err) {
			console.error("Ошибка подключения к БД:", err.message);
			retries -= 1;
			console.log(`Осталось попыток: ${retries}`);
			await new Promise((res) => setTimeout(res, 5000));
		}
	}

	await db.sequelize.sync({ alter: true });
	console.log("🗂️ Модели синхронизированы");

	const PORT = process.env.PORT || 3000;
	app.listen(PORT, () => {
		console.log(`Сервер запущен на http://localhost:${PORT}`);
	});
}

startServer();
// Синхронизация моделей (в продакшене лучше использовать миграции)
db.sequelize.sync({ alter: true }).then(() => {
	console.log("Модели синхронизированы");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`Сервер запущен на порту ${PORT}`);
});

module.exports = app;
