const express = require('express');
const { deleteUser, getAllUsers } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin only routes
router.use(protect);
router.use(authorize('admin'));

router.get('/', getAllUsers);
router.delete('/:id', deleteUser);

module.exports = router;
