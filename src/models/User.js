const { DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");

module.exports = (sequelize) => {
	const User = sequelize.define(
		"User",
		{
			id: {
				type: DataTypes.STRING,
				primaryKey: true,
				allowNull: false,
				validate: { notEmpty: true },
			},
			password: {
				type: DataTypes.STRING,
				allowNull: false,
			},
		},
		{
			hooks: {
				beforeCreate: async (user) => {
					if (user.password) {
						user.password = await bcrypt.hash(user.password, 10);
					}
				},
				beforeUpdate: async (user) => {
					if (user.password) {
						user.password = await bcrypt.hash(user.password, 10);
					}
				},
			},
			timestamps: true,
		},
	);

	User.prototype.validPassword = async function (password) {
		return await bcrypt.compare(password, this.password);
	};

	return User;
};
