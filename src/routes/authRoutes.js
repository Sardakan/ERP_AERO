const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");

//POST /api/signin
//Получение пары токенов по id и паролю

router.post("/signin", authController.signin);

//POST /api/signin/new_token
//Обновление access токена по refresh токену

router.post("/signin/new_token", authController.refreshToken);

//POST /api/signup
//Регистрация нового пользователя

router.post("/signup", authController.signup);

//GET /api/info
//Возвращает ID текущего пользователя(требуется JWT)

router.get("/info", authenticate, authController.info);

//GET /api/logout
//Выход — отзыв текущего refresh токена

router.get("/logout", authenticate, authController.logout);

module.exports = router;
