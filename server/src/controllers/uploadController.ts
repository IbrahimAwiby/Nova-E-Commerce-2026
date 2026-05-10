import { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";
import { deleteFromCloudinary } from "../config/cloudinary";
import Product from "../models/Product";

// PRODUCT IMAGES
// @desc    Upload product images
// @route   POST /api/v1/products/:id/images
// @access  Private/Admin
export const uploadProductImages = asyncHandler(
  async (req: Request, res: Response) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    // Check if files were uploaded
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      throw new AppError("Please upload at least one image", 400);
    }

    // Check total images limit (MAX 5)
    const currentCount = product.images?.length || 0;
    const maxImages = 5;

    if (currentCount + files.length > maxImages) {
      throw new AppError(
        `Maximum ${maxImages} images allowed. You currently have ${currentCount} image(s). You can only upload ${maxImages - currentCount} more.`,
        400,
      );
    }

    // Add new images
    const newImages = files.map((file: any) => {
      const public_id = file.filename || file.public_id || file.key;
      const url = file.path || file.url || file.secure_url;

      if (!public_id || !url) {
        throw new AppError("Failed to get image data from upload", 500);
      }

      return { public_id, url };
    });

    product.images.push(...newImages);
    await product.save();

    res
      .status(200)
      .json(
        ApiResponse.success(
          product,
          `${files.length} image(s) uploaded successfully`,
        ),
      );
  },
);

// @desc    Delete product image
// @route   DELETE /api/v1/products/:id/images/:imageId
// @access  Private/Admin
export const deleteProductImage = asyncHandler(
  async (req: Request, res: Response) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    // Find image by public_id or MongoDB _id
    const image = product.images.find(
      (img: any) =>
        img.public_id === req.params.imageId ||
        img._id?.toString() === req.params.imageId,
    );

    if (!image) {
      throw new AppError("Image not found", 404);
    }

    // Delete from Cloudinary
    await deleteFromCloudinary(image.public_id);

    // Remove from product
    product.images = product.images.filter(
      (img: any) => img.public_id !== image.public_id,
    );

    await product.save();

    res.json(ApiResponse.success(product, "Image deleted successfully"));
  },
);

// CATEGORY IMAGE
// @desc    Upload category image
// @route   POST /api/v1/categories/:id/image
// @access  Private/Admin
export const uploadCategoryImage = asyncHandler(
  async (req: Request, res: Response) => {
    const Category = require("../models/Category").default;

    const category = await Category.findById(req.params.id);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    if (!req.file) {
      throw new AppError("Please upload an image", 400);
    }

    // Delete old image if exists
    if (category.image?.public_id) {
      await deleteFromCloudinary(category.image.public_id);
    }

    // Update with new image
    category.image = {
      public_id: (req.file as any).filename || (req.file as any).public_id,
      url: req.file.path,
    };

    await category.save();

    res.json(ApiResponse.success(category, "Category image uploaded"));
  },
);

// @desc    Delete category image
// @route   DELETE /api/v1/categories/:id/image
// @access  Private/Admin
export const deleteCategoryImage = asyncHandler(
  async (req: Request, res: Response) => {
    const Category = require("../models/Category").default;

    const category = await Category.findById(req.params.id);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    if (!category.image?.public_id) {
      throw new AppError("No image to delete", 400);
    }

    // Delete from Cloudinary
    await deleteFromCloudinary(category.image.public_id);

    // Remove from category
    category.image = undefined;
    await category.save();

    res.json(ApiResponse.success(category, "Image deleted"));
  },
);

// USER AVATAR
// @desc    Upload user avatar
// @route   POST /api/v1/users/avatar
// @access  Private
export const uploadUserAvatar = asyncHandler(
  async (req: Request, res: Response) => {
    const User = require("../models/User").default;

    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!req.file) {
      throw new AppError("Please upload an image", 400);
    }

    // Delete old avatar if exists
    if (user.avatar?.public_id) {
      await deleteFromCloudinary(user.avatar.public_id);
    }

    // Update with new avatar
    user.avatar = {
      public_id: (req.file as any).filename || (req.file as any).public_id,
      url: req.file.path,
    };

    await user.save();

    res.json(
      ApiResponse.success(
        {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          avatar: user.avatar,
        },
        "Avatar uploaded successfully",
      ),
    );
  },
);

// @desc    Delete user avatar
// @route   DELETE /api/v1/users/avatar
// @access  Private
export const deleteUserAvatar = asyncHandler(
  async (req: Request, res: Response) => {
    const User = require("../models/User").default;

    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.avatar?.public_id) {
      throw new AppError("No avatar to delete", 400);
    }

    // Delete from Cloudinary
    await deleteFromCloudinary(user.avatar.public_id);

    // Remove avatar
    user.avatar = undefined;
    await user.save();

    res.json(ApiResponse.success(null, "Avatar deleted"));
  },
);
