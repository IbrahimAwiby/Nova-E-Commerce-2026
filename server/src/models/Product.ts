import mongoose, { Document } from "mongoose";

interface IProductImage {
  public_id: string;
  url: string;
  alt?: string;
}

interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  category: mongoose.Types.ObjectId;
  brand: string;
  images: IProductImage[];
  ratings: number;
  numReviews: number;
  isActive: boolean;
  isFeatured: boolean;
  tags: string[];
  specifications: Map<string, string>;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new mongoose.Schema({
  public_id: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  alt: String,
});

const productSchema = new mongoose.Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      maxlength: 5000,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: 0,
    },
    discountPrice: {
      type: Number,
      min: 0,
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    brand: {
      type: String,
      required: [true, "Brand is required"],
    },
    images: {
      type: [productImageSchema],
      validate: {
        validator: function (images: IProductImage[]) {
          return images.length <= 5; // Changed from 10 to 5
        },
        message: "Maximum 5 images allowed",
      },
    },
    ratings: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    tags: [String],
    specifications: {
      type: Map,
      of: String,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

productSchema.index({ name: "text", description: "text" });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ ratings: -1 });

export default mongoose.model<IProduct>("Product", productSchema);
