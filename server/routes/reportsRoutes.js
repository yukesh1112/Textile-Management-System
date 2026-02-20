const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');

router.get('/sales', reportsController.getSalesSummary);
router.get('/stock', reportsController.getStockReport);
router.get('/payments', reportsController.getPaymentSummary);
router.get('/purchases', reportsController.getPurchaseSummary);

module.exports = router;
