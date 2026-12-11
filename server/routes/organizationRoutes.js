
const express = require('express');

const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    getProfile,
    updateProfile
} = require('../controllers/organizationController');

// Protected profile routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

module.exports = router;
