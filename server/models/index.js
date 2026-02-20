const sequelize = require('../config/db');
const User = require('./User');
const Product = require('./Product');
const Category = require('./Category');
const Supplier = require('./Supplier');
const Customer = require('./Customer');
const Purchase = require('./Purchase');
const PurchaseItem = require('./PurchaseItem');
const Sale = require('./Sale');
const SaleItem = require('./SaleItem');
const Payment = require('./Payment');

const initModels = () => {
    // Product - Category
    Category.hasMany(Product, { foreignKey: 'categoryId' });
    Product.belongsTo(Category, { foreignKey: 'categoryId' });

    // Purchase - Supplier
    Supplier.hasMany(Purchase, { foreignKey: 'supplierId' });
    Purchase.belongsTo(Supplier, { foreignKey: 'supplierId' });

    // Purchase - PurchaseItem - Product
    Purchase.hasMany(PurchaseItem, { foreignKey: 'purchaseId' });
    PurchaseItem.belongsTo(Purchase, { foreignKey: 'purchaseId' });
    Product.hasMany(PurchaseItem, { foreignKey: 'productId' });
    PurchaseItem.belongsTo(Product, { foreignKey: 'productId' });

    // Sale - Customer
    Customer.hasMany(Sale, { foreignKey: 'customerId' });
    Sale.belongsTo(Customer, { foreignKey: 'customerId' });

    // Sale - SaleItem - Product
    Sale.hasMany(SaleItem, { foreignKey: 'saleId' });
    SaleItem.belongsTo(Sale, { foreignKey: 'saleId' });
    Product.hasMany(SaleItem, { foreignKey: 'productId' });
    SaleItem.belongsTo(Product, { foreignKey: 'productId' });
};

module.exports = {
    sequelize,
    User,
    Product,
    Category,
    Supplier,
    Customer,
    Purchase,
    PurchaseItem,
    Sale,
    SaleItem,
    Payment,
    initModels
};

initModels();
