
const express = require('express');
const router = express.Router();

const { getDashboardStats } = require('../controllers/dashboardController');

const protect = require('../middleware/authMiddleware');

// Protect dashboard API
router.use(protect);

// Get dashboard statistics
router.get('/', getDashboardStats);

module.exports = router;
