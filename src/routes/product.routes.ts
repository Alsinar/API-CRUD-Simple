import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';

const router = Router();

const adminOnly = [authenticate, authorize('admin')];

// Reading is public; writing requires an admin
router.route('/').get(getProducts).post(adminOnly, createProduct);

router.route('/:id').get(getProduct).put(adminOnly, updateProduct).delete(adminOnly, deleteProduct);

export default router;
