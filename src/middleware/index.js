const { authenticate } = require("./authMiddleware");
const upload = require("./uploadMiddleware");

module.exports = {
	authenticate,
	upload,
};
