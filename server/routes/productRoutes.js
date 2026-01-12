const express = require('express');
const {
  getAllProducts,
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getSuggestedProducts // Import new controller
} = require('../controllers/productController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', getAllProducts);
router.get('/categories', getCategories);
router.get('/suggested', protect, getSuggestedProducts); // New route (protected so we know the user)
router.get('/category/:category', getProductsByCategory);
router.get('/:id', getProductById);

// Admin routes (protected)
router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;
