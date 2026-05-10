import { Request, Response } from "express";
import Wishlist from "../models/Wishlist";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";

// @desc    Get user wishlist
// @route   GET /api/v1/wishlist
// @access  Private
export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: "products",
    select: "name price discountPrice images ratings stockQuantity",
    populate: { path: "category", select: "name slug" },
  });

  if (!wishlist) {
    return res.json(ApiResponse.success({ products: [] }));
  }

  res.json(ApiResponse.success(wishlist));
});

// @desc    Add to wishlist
// @route   POST /api/v1/wishlist/add
// @access  Private
export const addToWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    const { productId } = req.body;

    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        products: [productId],
      });
    } else {
      if (wishlist.products.includes(productId)) {
        throw new AppError("Product already in wishlist", 400);
      }
      wishlist.products.push(productId);
      await wishlist.save();
    }

    await wishlist.populate({
      path: "products",
      select: "name price discountPrice images ratings",
    });

    res.json(ApiResponse.success(wishlist, "Added to wishlist"));
  },
);

// @desc    Remove from wishlist
// @route   DELETE /api/v1/wishlist/remove/:productId
// @access  Private
export const removeFromWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      throw new AppError("Wishlist not found", 404);
    }

    wishlist.products = wishlist.products.filter(
      (p: any) => p.toString() !== req.params.productId,
    );

    await wishlist.save();

    res.json(ApiResponse.success(wishlist, "Removed from wishlist"));
  },
);
