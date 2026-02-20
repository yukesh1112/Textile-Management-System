const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');

router.get('/', purchaseController.getAllPurchases);
router.get('/:id', purchaseController.getPurchaseById);
router.post('/', purchaseController.createPurchase);
router.put('/:id/status', purchaseController.updatePurchaseStatus);
router.delete('/:id', purchaseController.deletePurchase);

module.exports = router;
