import { Request, Response } from "express";
import Category from "../models/Category";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";
import Product from "../models/Product";
import { deleteFromCloudinary } from "../config/cloudinary";

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
export const getCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const categories = await Category.find({ isActive: true })
      .populate("parent", "name slug")
      .sort({ name: 1 });

    res.json(ApiResponse.success(categories));
  },
);

// @desc    Get single category
// @route   GET /api/v1/categories/:id
// @access  Public
export const getCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findById(req.params.id).populate(
    "parent",
    "name slug",
  );

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  res.json(ApiResponse.success(category));
});

// @desc    Get category by slug
// @route   GET /api/v1/categories/slug/:slug
// @access  Public
export const getCategoryBySlug = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await Category.findOne({ slug: req.params.slug }).populate(
      "parent",
      "name slug",
    );

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    res.json(ApiResponse.success(category));
  },
);

// @desc    Create category
// @route   POST /api/v1/categories
// @access  Private/Admin
export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await Category.create(req.body);
    res.status(201).json(ApiResponse.success(category, "Category created"));
  },
);

// @desc    Update category
// @route   PUT /api/v1/categories/:id
// @access  Private/Admin
export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    res.json(ApiResponse.success(category, "Category updated"));
  },
);

// @desc    Delete category (with safety check)
// @route   DELETE /api/v1/categories/:id
// @access  Private/Admin
export const deleteCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await Category.findById(req.params.id);

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    // Check if any products use this category
    const productsCount = await Product.countDocuments({
      category: category._id,
    });

    if (productsCount > 0) {
      throw new AppError(
        `Cannot delete this category. ${productsCount} product(s) are still using it. Please reassign or delete those products first.`,
        400,
      );
    }

    // Delete category image from Cloudinary if exists
    if (category.image?.public_id) {
      try {
        await deleteFromCloudinary(category.image.public_id);
      } catch (err) {
        console.error("Error deleting category image:", err);
      }
    }

    // Reassign subcategories to no parent
    await Category.updateMany(
      { parent: category._id },
      { $unset: { parent: "" } },
    );

    // Hard delete
    await Category.findByIdAndDelete(category._id);

    res.json(ApiResponse.success(null, "Category permanently deleted"));
  },
);
