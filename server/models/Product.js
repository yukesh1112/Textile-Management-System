const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Product = sequelize.define('Product', {
    name: { type: DataTypes.STRING, allowNull: false },
    sku: { type: DataTypes.STRING, unique: true },
    description: DataTypes.TEXT,
    color: DataTypes.STRING,
    size: DataTypes.STRING,
    costPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    sellingPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    stockQuantity: { type: DataTypes.INTEGER, defaultValue: 0 },
    lowStockThreshold: { type: DataTypes.INTEGER, defaultValue: 10 },
    imageUrl: DataTypes.STRING,
    categoryId: { type: DataTypes.INTEGER, allowNull: true }
});

module.exports = Product;
