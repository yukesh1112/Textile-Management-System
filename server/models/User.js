const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
// In a real app, use bcrypt for password hashing.
// For this prototype, we'll store plain text or simple hash if needed, but implementation plan didn't specify auth details.
// I'll add a hook for hashing later if needed, for now just the schema.

const User = sequelize.define('User', {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('admin', 'staff'), defaultValue: 'staff' }
});

module.exports = User;
