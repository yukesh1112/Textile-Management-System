const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Payment = sequelize.define('Payment', {
    referenceId: { type: DataTypes.INTEGER, allowNull: true },
    referenceType: { type: DataTypes.ENUM('sale', 'purchase'), allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    paymentDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    method: { type: DataTypes.ENUM('cash', 'card', 'upi', 'bank_transfer'), defaultValue: 'cash' },
    remarks: DataTypes.TEXT
});

module.exports = Payment;
