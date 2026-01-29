const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
	const File = sequelize.define(
		"File",
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			filename: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			extension: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			mimeType: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			size: {
				type: DataTypes.BIGINT,
				allowNull: false,
			},
			uploadDate: {
				type: DataTypes.DATE,
				defaultValue: DataTypes.NOW,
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
			filePath: {
				type: DataTypes.STRING,
				allowNull: false,
			},
		},
		{
			timestamps: false,
		},
	);

	return File;
};
