const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

// Проверка, существования папки uploads, если нет — создаём
const uploadDir = process.env.UPLOAD_DIR || "./uploads";
if (!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
}

// Настройка хранилища Multer
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, uploadDir); // путь сохранения
	},
	filename: (req, file, cb) => {
		// Генерация уникального имени файла
		const uniqueSuffix = Date.now() + "-" + crypto.randomBytes(8).toString("hex");
		const ext = path.extname(file.originalname);
		const originalNameWithoutExt = path.basename(file.originalname, ext);
		const filename = `${originalNameWithoutExt}_${uniqueSuffix}${ext}`;
		cb(null, filename);
	},
});

// Фильтр формата файлов
const fileFilter = (req, file, cb) => {
	cb(null, true); // разрешаем все
};

// Лимит размера файла: из .env или 10 МБ по умолчанию
const MAX_FILE_SIZE = process.env.MAX_FILE_SIZE || 10 * 1024 * 1024;

const upload = multer({
	storage,
	fileFilter,
	limits: {
		fileSize: MAX_FILE_SIZE,
	},
});

module.exports = upload;
