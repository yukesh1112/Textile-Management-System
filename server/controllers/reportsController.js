const { Sale, SaleItem, Product, Customer, Purchase, PurchaseItem, Supplier, Payment, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.getSalesSummary = async (req, res) => {
    try {
        const { from, to } = req.query;
        const where = {};
        if (from || to) {
            where.createdAt = {};
            if (from) where.createdAt[Op.gte] = new Date(from);
            if (to) where.createdAt[Op.lte] = new Date(to + 'T23:59:59');
        }

        const sales = await Sale.findAll({
            where,
            include: [
                { model: Customer },
                { model: SaleItem, include: [Product] }
            ]
        });

        // Monthly breakdown
        const monthly = {};
        sales.forEach(sale => {
            const month = new Date(sale.date || sale.createdAt).toISOString().slice(0, 7); // YYYY-MM
            if (!monthly[month]) monthly[month] = { count: 0, total: 0 };
            monthly[month].count++;
            monthly[month].total += Number(sale.totalAmount);
        });

        // Top products
        const productMap = {};
        sales.forEach(sale => {
            (sale.SaleItems || []).forEach(item => {
                const name = item.Product?.name || `Product #${item.productId}`;
                if (!productMap[name]) productMap[name] = { qty: 0, revenue: 0 };
                productMap[name].qty += item.quantity;
                productMap[name].revenue += item.quantity * Number(item.salePrice);
            });
        });

        const topProducts = Object.entries(productMap)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10);

        res.json({
            total: sales.reduce((s, sale) => s + Number(sale.totalAmount), 0),
            count: sales.length,
            monthly,
            topProducts,
            sales
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStockReport = async (req, res) => {
    try {
        const products = await Product.findAll({ include: ['Category'] });
        const totalValue = products.reduce((s, p) => s + p.stockQuantity * Number(p.costPrice), 0);
        const lowStock = products.filter(p => p.stockQuantity < p.lowStockThreshold);
        const outOfStock = products.filter(p => p.stockQuantity === 0);

        res.json({
            products,
            totalValue,
            lowStock,
            outOfStock,
            total: products.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPaymentSummary = async (req, res) => {
    try {
        const payments = await Payment.findAll();
        const incoming = payments.filter(p => p.referenceType === 'sale').reduce((s, p) => s + Number(p.amount), 0);
        const outgoing = payments.filter(p => p.referenceType === 'purchase').reduce((s, p) => s + Number(p.amount), 0);

        // Pending calculations
        const sales = await Sale.findAll({ where: { paymentStatus: { [Op.ne]: 'paid' } } });
        const pendingSales = await Promise.all(sales.map(async s => {
            const paid = payments.filter(p => p.referenceType === 'sale' && p.referenceId === s.id)
                .reduce((sum, p) => sum + Number(p.amount), 0);
            return { id: s.id, total: Number(s.totalAmount), paid, pending: Number(s.totalAmount) - paid };
        }));

        res.json({
            payments,
            incoming,
            outgoing,
            net: incoming - outgoing,
            pendingSales: pendingSales.filter(s => s.pending > 0)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPurchaseSummary = async (req, res) => {
    try {
        const purchases = await Purchase.findAll({
            include: [{ model: Supplier }, { model: PurchaseItem, include: [Product] }]
        });

        const monthly = {};
        purchases.forEach(p => {
            const month = new Date(p.createdAt).toISOString().slice(0, 7);
            if (!monthly[month]) monthly[month] = { count: 0, total: 0 };
            monthly[month].count++;
            monthly[month].total += Number(p.totalAmount);
        });

        // Per supplier summary
        const supplierMap = {};
        purchases.forEach(p => {
            const name = p.Supplier?.name || `Supplier #${p.supplierId}`;
            if (!supplierMap[name]) supplierMap[name] = { count: 0, total: 0 };
            supplierMap[name].count++;
            supplierMap[name].total += Number(p.totalAmount);
        });

        res.json({
            purchases,
            total: purchases.reduce((s, p) => s + Number(p.totalAmount), 0),
            monthly,
            supplierSummary: Object.entries(supplierMap).map(([name, data]) => ({ name, ...data }))
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
