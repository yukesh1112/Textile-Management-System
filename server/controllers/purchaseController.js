const { Purchase, PurchaseItem, Product, Supplier, sequelize } = require('../models');

exports.getAllPurchases = async (req, res) => {
    try {
        const purchases = await Purchase.findAll({
            include: [
                { model: Supplier },
                { model: PurchaseItem, include: [Product] }
            ]
        });
        res.json(purchases);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPurchaseById = async (req, res) => {
    try {
        const { id } = req.params;
        const purchase = await Purchase.findByPk(id, {
            include: [
                { model: Supplier },
                { model: PurchaseItem, include: [Product] }
            ]
        });
        if (!purchase) return res.status(404).json({ message: 'Purchase not found' });
        res.json(purchase);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createPurchase = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { supplierId, items, status, totalAmount } = req.body;

        const purchase = await Purchase.create({
            supplierId,
            status: status || 'pending',
            totalAmount
        }, { transaction: t });

        for (const item of items) {
            await PurchaseItem.create({
                purchaseId: purchase.id,
                productId: item.productId,
                quantity: item.quantity,
                costPrice: item.costPrice
            }, { transaction: t });

            // specific logic: if 'completed', update stock
            // However, usually Purchase Order is created first, then Goods Received.
            // For this prototype, if status is 'completed' immediately, we update stock.
            if (status === 'completed') {
                const product = await Product.findByPk(item.productId, { transaction: t });
                if (product) {
                    await product.update({
                        stockQuantity: product.stockQuantity + parseInt(item.quantity)
                    }, { transaction: t });
                }
            }
        }

        await t.commit();
        const fullPurchase = await Purchase.findByPk(purchase.id, {
            include: [{ model: PurchaseItem, include: [Product] }]
        });
        res.status(201).json(fullPurchase);
    } catch (error) {
        await t.rollback();
        res.status(400).json({ error: error.message });
    }
};

exports.updatePurchaseStatus = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { status } = req.body;

        const purchase = await Purchase.findByPk(id, { include: [PurchaseItem] }, { transaction: t });
        if (!purchase) {
            await t.rollback();
            return res.status(404).json({ message: 'Purchase not found' });
        }

        if (purchase.status !== 'completed' && status === 'completed') {
            // Stock In
            for (const item of purchase.PurchaseItems) {
                const product = await Product.findByPk(item.productId, { transaction: t });
                if (product) {
                    await product.update({
                        stockQuantity: product.stockQuantity + item.quantity
                    }, { transaction: t });
                }
            }
        }

        await purchase.update({ status }, { transaction: t });
        await t.commit();
        res.json(purchase);
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
}

exports.deletePurchase = async (req, res) => {
    try {
        const { id } = req.params;
        // Should validation be added to prevent deleting completed purchases?
        // For now, allow it but maybe warn. Or finding constraint violations.
        await Purchase.destroy({ where: { id } });
        res.json({ message: 'Purchase deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
