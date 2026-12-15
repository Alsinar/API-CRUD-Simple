const Product = require('../models/product.model');
const AppError = require('../utils/AppError');
const pick = require('../utils/pick');

// Only these fields can be set by clients
const PRODUCT_FIELDS = ['name', 'quantity', 'price', 'image'];

// GET /api/products
const getProducts = async (req, res) => {
  const products = await Product.find({});
  res.status(200).json(products);
};

// GET /api/products/:id
const getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json(product);
};

// POST /api/products (admin)
const createProduct = async (req, res) => {
  const product = await Product.create(pick(req.body, PRODUCT_FIELDS));
  res.status(201).json(product);
};

// PUT /api/products/:id (admin)
const updateProduct = async (req, res) => {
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
const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({ message: 'Product deleted successfully' });
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
