const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Customer = sequelize.define('Customer', {
    name: { type: DataTypes.STRING, allowNull: false },
    contact: DataTypes.STRING,
    email: DataTypes.STRING,
    address: DataTypes.TEXT
});

module.exports = Customer;
