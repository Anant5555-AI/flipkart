const express = require('express');
const { getAdminStats } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get Dashboard Stats
router.get('/stats', protect, authorize('admin'), getAdminStats);

module.exports = router;
