const { File, User } = require("../utils/db");
const fs = require("fs");
const path = require("path");

// Папка для загрузок
const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";

//[POST] /api/file/upload
//Загрузка файла

exports.uploadFile = async (req, res) => {
	if (!req.file) {
		return res.status(400).json({ error: "Файл не загружен" });
	}

	try {
		const { filename, size, mimetype, path: filePath } = req.file;
		const userId = req.user.id;

		// Извлечение расширения
		const extension = path.extname(filename).toLowerCase();

		// Сохранение записи в БД
		const fileRecord = await File.create({
			filename,
			extension,
			mimeType: mimetype,
			size,
			uploadDate: new Date(),
			userId,
			filePath,
		});

		return res.status(201).json({
			message: "Файл успешно загружен",
			file: {
				id: fileRecord.id,
				filename: fileRecord.filename,
				extension: fileRecord.extension,
				mimeType: fileRecord.mimeType,
				size: fileRecord.size,
				uploadDate: fileRecord.uploadDate,
				url: `/uploads/${fileRecord.filename}`,
			},
		});
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка сервера при сохранении файла" });
	}
};

//[GET] /api/file/list
//Получение списка файлов с пагинацией

exports.listFiles = async (req, res) => {
	const page = parseInt(req.query.page) || 1;
	const limit = parseInt(req.query.limit) || 10;
	const offset = (page - 1) * limit;

	try {
		const { count, rows: files } = await File.findAndCountAll({
			where: { userId: req.user.id },
			attributes: ["id", "filename", "extension", "mimeType", "size", "uploadDate"],
			limit,
			offset,
			order: [["uploadDate", "DESC"]],
		});

		return res.json({
			page,
			limit,
			total: count,
			pages: Math.ceil(count / limit),
			files,
		});
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка при получении списка файлов" });
	}
};

//[GET] /api/file/info/:id
//Информация о конкретном файле

exports.fileInfo = async (req, res) => {
	const { id } = req.params;

	try {
		const file = await File.findOne({
			where: { id, userId: req.user.id },
			attributes: ["id", "filename", "extension", "mimeType", "size", "uploadDate"],
		});

		if (!file) {
			return res.status(404).json({ error: "Файл не найден или доступ запрещён" });
		}

		return res.json(file);
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка сервера" });
	}
};

//[GET] /api/file/download/:id
//Скачивание файла

exports.downloadFile = async (req, res) => {
	const { id } = req.params;

	try {
		const file = await File.findOne({
			where: { id, userId: req.user.id },
		});

		if (!file) {
			return res.status(404).json({ error: "Файл не найден или доступ запрещён" });
		}

		const filePath = path.resolve(file.filePath);

		if (!fs.existsSync(filePath)) {
			return res.status(404).json({ error: "Файл не найден на сервере" });
		}

		res.download(filePath, file.filename, (err) => {
			if (err) {
				console.error("Ошибка при скачивании:", err);
				return res.status(500).json({ error: "Ошибка при скачивании" });
			}
		});
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка сервера" });
	}
};

//[PUT] /api/file/update/:id
//Обновление имени файла (пример)

exports.updateFile = async (req, res) => {
	const { id } = req.params;
	const { filename } = req.body;

	if (!filename) {
		return res.status(400).json({ error: "Требуется новое имя файла" });
	}

	try {
		const file = await File.findOne({ where: { id, userId: req.user.id } });

		if (!file) {
			return res.status(404).json({ error: "Файл не найден или доступ запрещён" });
		}

		// Обновляем только имя
		file.filename = filename;
		await file.save();

		return res.json({
			message: "Файл успешно обновлён",
			file: {
				id: file.id,
				filename: file.filename,
			},
		});
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка при обновлении файла" });
	}
};

//[DELETE] /api/file/delete/:id
//Удаление файла

exports.deleteFile = async (req, res) => {
	const { id } = req.params;

	try {
		const file = await File.findOne({ where: { id, userId: req.user.id } });

		if (!file) {
			return res.status(404).json({ error: "Файл не найден или доступ запрещён" });
		}

		const filePath = path.resolve(file.filePath);

		// Удаляем файл с диска
		if (fs.existsSync(filePath)) {
			fs.unlinkSync(filePath);
		}

		// Удаляем запись из БД
		await file.destroy();

		return res.json({ message: "Файл успешно удалён" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: "Ошибка при удалении файла" });
	}
};
