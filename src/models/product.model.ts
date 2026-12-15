import { Schema, model } from 'mongoose';

export interface IProduct {
  name: string;
  quantity: number;
  price: number;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name must be at most 200 characters'],
    },
    quantity: {
      type: Number,
      default: 0,
      min: [0, 'Quantity cannot be negative'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    image: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

export const PRODUCT_FIELDS = ['name', 'quantity', 'price', 'image'] as const;

export const Product = model<IProduct>('Product', productSchema);
