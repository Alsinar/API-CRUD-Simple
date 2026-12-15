const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/product.controller');

const router = express.Router();

const adminOnly = [authenticate, authorize('admin')];

// Reading is public; writing requires an admin
router.route('/').get(getProducts).post(adminOnly, createProduct);

router
  .route('/:id')
  .get(getProduct)
  .put(adminOnly, updateProduct)
  .delete(adminOnly, deleteProduct);

module.exports = router;
