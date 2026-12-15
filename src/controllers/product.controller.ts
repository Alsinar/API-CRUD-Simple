import type { Request, Response } from 'express';
import { Product, PRODUCT_FIELDS } from '../models/product.model';
import { AppError } from '../utils/AppError';
import { pick } from '../utils/pick';

type IdParams = { id: string };

// GET /api/products
export const getProducts = async (_req: Request, res: Response) => {
  const products = await Product.find({});
  res.status(200).json(products);
};

// GET /api/products/:id
export const getProduct = async (req: Request<IdParams>, res: Response) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json(product);
};

// POST /api/products (admin)
export const createProduct = async (req: Request, res: Response) => {
  const product = await Product.create(pick(req.body, PRODUCT_FIELDS));
  res.status(201).json(product);
};

// PUT /api/products/:id (admin)
export const updateProduct = async (req: Request<IdParams>, res: Response) => {
  const product = await Product.findByIdAndUpdate(req.params.id, pick(req.body, PRODUCT_FIELDS), {
    new: true, // return the updated document
    runValidators: true, // apply schema validation on update
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json(product);
};

// DELETE /api/products/:id (admin)
export const deleteProduct = async (req: Request<IdParams>, res: Response) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({ message: 'Product deleted successfully' });
};
