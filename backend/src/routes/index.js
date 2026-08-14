const express = require('express');
const ticketRoutes = require('./ticketRoutes');
const dashboardController = require('../controllers/dashboardController');
const lookupController = require('../controllers/lookupController');

const router = express.Router();

router.use('/tickets', ticketRoutes);
router.get('/dashboard', dashboardController.getDashboard);

router.get('/customers', lookupController.getCustomers);
router.get('/agents', lookupController.getAgents);
router.get('/categories', lookupController.getCategories);

module.exports = router;
