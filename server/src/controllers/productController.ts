import { Request, Response } from "express";
import Product from "../models/Product";
import Review from "../models/Review";
import Cart from "../models/Cart";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";
import { deleteFromCloudinary } from "../config/cloudinary";

// @desc    Get all products
// @route   GET /api/v1/products
// @access  Public
export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  // Build query
  let query: any = { isActive: true };

  // Filter by category
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Filter by brand
  if (req.query.brand) {
    query.brand = req.query.brand;
  }

  // Filter by price range
  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
  }

  // Filter by rating
  if (req.query.minRating) {
    query.ratings = { $gte: Number(req.query.minRating) };
  }

  // Search
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: "i" } },
      { description: { $regex: req.query.search, $options: "i" } },
    ];
  }

  // Filter by stock
  if (req.query.inStock === "true") {
    query.stockQuantity = { $gt: 0 };
  }

  // Sort
  let sortOption: any = { createdAt: -1 };
  if (req.query.sort) {
    const sortField = req.query.sort as string;
    switch (sortField) {
      case "price_asc":
        sortOption = { price: 1 };
        break;
      case "price_desc":
        sortOption = { price: -1 };
        break;
      case "rating":
        sortOption = { ratings: -1 };
        break;
      case "name":
        sortOption = { name: 1 };
        break;
      case "newest":
        sortOption = { createdAt: -1 };
        break;
    }
  }

  const products = await Product.find(query)
    .populate("category", "name slug")
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments(query);

  res.json(
    ApiResponse.success({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    }),
  );
});

// @desc    Get single product
// @route   GET /api/v1/products/:id
// @access  Public
export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id)
    .populate("category", "name slug")
    .populate("createdBy", "firstName lastName");

  if (!product || !product.isActive) {
    throw new AppError("Product not found", 404);
  }

  res.json(ApiResponse.success(product));
});

// @desc    Create product
// @route   POST /api/v1/products
// @access  Private/Admin
export const createProduct = asyncHandler(
  async (req: Request, res: Response) => {
    req.body.createdBy = req.user._id;

    const product = await Product.create(req.body);

    res.status(201).json(ApiResponse.success(product, "Product created"));
  },
);

// @desc    Update product
// @route   PUT /api/v1/products/:id
// @access  Private/Admin
export const updateProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    res.json(ApiResponse.success(product, "Product updated"));
  },
);

// @desc    Delete product (Hard delete + full cleanup)
// @route   DELETE /api/v1/products/:id
// @access  Private/Admin
export const deleteProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    // Delete all product images from Cloudinary
    if (product.images && product.images.length > 0) {
      for (const image of product.images) {
        if (image.public_id) {
          try {
            await deleteFromCloudinary(image.public_id);
          } catch (err) {
            console.error(
              "Error deleting image from Cloudinary:",
              image.public_id,
              err,
            );
          }
        }
      }
    }

    // Delete all reviews for this product
    await Review.deleteMany({ product: product._id });

    // Remove product from all carts
    const carts = await Cart.find({ "items.product": product._id });
    for (const cart of carts) {
      cart.items = cart.items.filter(
        (item) => item.product.toString() !== product._id.toString(),
      );
      // Recalculate totals
      cart.totalAmount = cart.items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      );
      cart.totalItems = cart.items.reduce(
        (total, item) => total + item.quantity,
        0,
      );
      await cart.save();
    }

    // Hard delete the product from database
    await Product.findByIdAndDelete(product._id);

    res.json(
      ApiResponse.success(
        null,
        "Product and all related data permanently deleted",
      ),
    );
  },
);

// @desc    Get featured products
// @route   GET /api/v1/products/featured
// @access  Public
export const getFeaturedProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const products = await Product.find({ isFeatured: true, isActive: true })
      .limit(10)
      .populate("category", "name");

    res.json(ApiResponse.success(products));
  },
);

// @desc    Get product stats (Admin)
// @route   GET /api/v1/products/stats
// @access  Private/Admin
export const getProductStats = asyncHandler(
  async (req: Request, res: Response) => {
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const featuredProducts = await Product.countDocuments({ isFeatured: true });
    const outOfStock = await Product.countDocuments({ stockQuantity: 0 });
    const lowStock = await Product.countDocuments({
      stockQuantity: { $lt: 5, $gt: 0 },
    });

    res.json(
      ApiResponse.success({
        totalProducts,
        activeProducts,
        featuredProducts,
        outOfStock,
        lowStock,
      }),
    );
  },
);
