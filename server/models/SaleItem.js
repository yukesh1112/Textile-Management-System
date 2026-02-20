const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const SaleItem = sequelize.define('SaleItem', {
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    salePrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
});

module.exports = SaleItem;
