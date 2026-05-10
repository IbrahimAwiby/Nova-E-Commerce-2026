import { Request, Response } from "express";
import Review from "../models/Review";
import Product from "../models/Product";
import Order from "../models/Order";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";

// @desc    Get reviews for a product
// @route   GET /api/v1/reviews/product/:productId
// @access  Public
export const getProductReviews = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "firstName lastName avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({
      product: req.params.productId,
    });

    res.json(
      ApiResponse.success({
        reviews,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      }),
    );
  },
);

// @desc    Create review
// @route   POST /api/v1/reviews
// @access  Private
export const createReview = asyncHandler(
  async (req: Request, res: Response) => {
    const { product: productId, rating, title, comment } = req.body;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    // Check if user already reviewed
    const existingReview = await Review.findOne({
      user: req.user._id,
      product: productId,
    });

    if (existingReview) {
      throw new AppError("You have already reviewed this product", 400);
    }

    // Check if user purchased this product
    const hasOrdered = await Order.findOne({
      user: req.user._id,
      "items.product": productId,
      orderStatus: "delivered",
    });

    // Create review
    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating,
      title,
      comment,
      isVerifiedPurchase: !!hasOrdered,
    });

    // Update product rating
    const stats = await Review.aggregate([
      { $match: { product: product._id } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          numReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(productId, {
        ratings: Math.round(stats[0].avgRating * 10) / 10,
        numReviews: stats[0].numReviews,
      });
    }

    await review.populate("user", "firstName lastName avatar");

    res.status(201).json(ApiResponse.success(review, "Review created"));
  },
);

// @desc    Update review
// @route   PUT /api/v1/reviews/:id
// @access  Private
export const updateReview = asyncHandler(
  async (req: Request, res: Response) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new AppError("Review not found", 404);
    }

    if (review.user.toString() !== req.user._id.toString()) {
      throw new AppError("Not authorized", 403);
    }

    const { rating, title, comment } = req.body;
    review.rating = rating || review.rating;
    review.title = title || review.title;
    review.comment = comment || review.comment;

    await review.save();

    // Update product rating
    const stats = await Review.aggregate([
      { $match: { product: review.product } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          numReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(review.product, {
        ratings: Math.round(stats[0].avgRating * 10) / 10,
        numReviews: stats[0].numReviews,
      });
    }

    res.json(ApiResponse.success(review, "Review updated"));
  },
);

// @desc    Delete review
// @route   DELETE /api/v1/reviews/:id
// @access  Private
export const deleteReview = asyncHandler(
  async (req: Request, res: Response) => {
    console.log("Delete review request:", {
      reviewId: req.params.id,
      userId: req.user._id,
      userRole: req.user.role,
    });

    const review = await Review.findById(req.params.id);

    if (!review) {
      console.log("Review not found:", req.params.id);
      throw new AppError("Review not found", 404);
    }

    // Allow admin or review owner
    const reviewOwnerId = review.user.toString();
    const currentUserId = req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    console.log("Authorization check:", {
      reviewOwnerId,
      currentUserId,
      isAdmin,
      isOwner: reviewOwnerId === currentUserId,
    });

    if (reviewOwnerId !== currentUserId && !isAdmin) {
      throw new AppError("Not authorized to delete this review", 403);
    }

    // Delete the review
    await Review.findByIdAndDelete(review._id);
    console.log("Review deleted:", review._id);

    // Update product rating
    const stats = await Review.aggregate([
      { $match: { product: review.product } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          numReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(review.product, {
        ratings: Math.round(stats[0].avgRating * 10) / 10,
        numReviews: stats[0].numReviews,
      });
    } else {
      await Product.findByIdAndUpdate(review.product, {
        ratings: 0,
        numReviews: 0,
      });
    }

    res.json(ApiResponse.success(null, "Review deleted successfully"));
  },
);

// @desc    Mark review as helpful
// @route   POST /api/v1/reviews/:id/helpful
// @access  Private
export const markHelpful = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { $inc: { helpful: 1 } },
    { new: true },
  );

  if (!review) {
    throw new AppError("Review not found", 404);
  }

  res.json(ApiResponse.success(review, "Marked as helpful"));
});
