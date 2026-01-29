const express = require("express");
const router = express.Router();
const fileController = require("../controllers/fileController");
const { authenticate } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

//POST /api/file/upload
//Загрузка файла
router.post("/file/upload", authenticate, upload.single("file"), fileController.uploadFile);

//GET /api/file/list
//Список файлов с пагинацией
router.get("/file/list", authenticate, fileController.listFiles);

//GET /api/file/info/:id
//Информация о файле
router.get("/file/info/:id", authenticate, fileController.fileInfo);

//GET /api/file/download/:id
//Скачивание файла
router.get("/file/download/:id", authenticate, fileController.downloadFile);

//PUT /api/file/update/:id
//Обновление имени файла

router.put("/file/update/:id", authenticate, fileController.updateFile);

//DELETE /api/file/delete/:id
//Удаление файла

router.delete("/file/delete/:id", authenticate, fileController.deleteFile);

module.exports = router;
