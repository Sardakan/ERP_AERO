const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
	const Token = sequelize.define(
		"Token",
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			token: {
				type: DataTypes.TEXT,
				allowNull: false,
			},
			userId: {
				type: DataTypes.STRING,
				allowNull: false,
				references: {
					model: "Users",
					key: "id",
				},
				onDelete: "CASCADE",
			},
			expiresAt: {
				type: DataTypes.DATE,
				allowNull: false,
			},
			revoked: {
				type: DataTypes.BOOLEAN,
				defaultValue: false,
			},
		},
		{
			tableName: "tokens",
			timestamps: false,
		},
	);

	return Token;
};
