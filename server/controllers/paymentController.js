const { Payment, Sale, Purchase, sequelize } = require('../models');

exports.getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.findAll();
        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createPayment = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { referenceId, referenceType, amount, method, remarks } = req.body;

        const payment = await Payment.create({
            referenceId,
            referenceType,
            amount,
            method,
            remarks
        }, { transaction: t });

        // Update Reference (Sale/Purchase) payment status if needed
        if (referenceType === 'sale') {
            const sale = await Sale.findByPk(referenceId, { transaction: t });
            if (sale) {
                // Calculate total paid so far
                // For now, simple logic: if payment amount >= remaining, mark as paid.
                // In a real app we sum up all payments for this sale.
                // Let's just update to 'partial' or 'paid' based on a simple check or just leave it for now.
                // Better: Sum all payments for this sale.
                const payments = await Payment.findAll({
                    where: { referenceId, referenceType: 'sale' },
                    transaction: t
                });
                const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0); // Include current one? method is create, so it's in DB now?
                // Wait, await Payment.create is in transaction. valid.

                // Actually payment variable is the new one.
                // But findAll within transaction should see it? Yes.

                if (totalPaid >= sale.totalAmount) {
                    await sale.update({ paymentStatus: 'paid' }, { transaction: t });
                } else {
                    await sale.update({ paymentStatus: 'partial' }, { transaction: t });
                }
            }
        } else if (referenceType === 'purchase') {
            // Similar logic for purchase if we had paymentStatus in Purchase (we didn't explicitly add it to Purchase model, only status).
            // Let's assume Purchase status 'completed' handles it or we add payment tracking.
            // The requirements say "Payment Tracking".
            // We can infer payment status from totalAmount vs totalPaid.
        }

        await t.commit();
        res.status(201).json(payment);
    } catch (error) {
        await t.rollback();
        res.status(400).json({ error: error.message });
    }
};

exports.deletePayment = async (req, res) => {
    try {
        const { id } = req.params;
        await Payment.destroy({ where: { id } });
        res.json({ message: 'Payment deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
