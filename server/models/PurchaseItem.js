const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const PurchaseItem = sequelize.define('PurchaseItem', {
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    costPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
});

module.exports = PurchaseItem;
