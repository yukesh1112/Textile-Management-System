const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Supplier = sequelize.define('Supplier', {
    name: { type: DataTypes.STRING, allowNull: false },
    contact: DataTypes.STRING,
    email: DataTypes.STRING,
    address: DataTypes.TEXT
});

module.exports = Supplier;
