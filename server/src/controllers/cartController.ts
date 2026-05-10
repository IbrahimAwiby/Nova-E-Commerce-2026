import { Request, Response } from "express";
import Cart from "../models/Cart";
import Product from "../models/Product";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";

// @desc    Get user cart
// @route   GET /api/v1/cart
// @access  Private
export const getCart = asyncHandler(async (req: Request, res: Response) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "name price stockQuantity images",
  );

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  res.json(ApiResponse.success(cart));
});

// @desc    Add item to cart
// @route   POST /api/v1/cart/add
// @access  Private
export const addToCart = asyncHandler(async (req: Request, res: Response) => {
  const { productId, quantity = 1 } = req.body;

  // Check product exists and has stock
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  if (product.stockQuantity < quantity) {
    throw new AppError(`Only ${product.stockQuantity} items available`, 400);
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    // Create new cart
    cart = await Cart.create({
      user: req.user._id,
      items: [
        {
          product: productId,
          name: product.name,
          price: product.discountPrice || product.price,
          quantity,
          image: product.images[0]?.url || "",
          stockQuantity: product.stockQuantity,
        },
      ],
    });
  } else {
    // Check if item already in cart
    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (itemIndex > -1) {
      // Update quantity
      const newQuantity = cart.items[itemIndex].quantity + quantity;

      if (newQuantity > product.stockQuantity) {
        throw new AppError(
          `Only ${product.stockQuantity} items available`,
          400,
        );
      }

      cart.items[itemIndex].quantity = newQuantity;
      cart.items[itemIndex].price = product.discountPrice || product.price;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        name: product.name,
        price: product.discountPrice || product.price,
        quantity,
        image: product.images[0]?.url || "",
        stockQuantity: product.stockQuantity,
      });
    }
  }

  // Calculate totals
  cart.totalAmount = cart.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  cart.totalItems = cart.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  await cart.save();

  res.json(ApiResponse.success(cart, "Item added to cart"));
});

// @desc    Update cart item quantity
// @route   PUT /api/v1/cart/update/:productId
// @access  Private
export const updateCartItem = asyncHandler(
  async (req: Request, res: Response) => {
    const { quantity } = req.body;
    const productId = req.params.productId;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      throw new AppError("Cart not found", 404);
    }

    // Find item - handle both string and ObjectId comparison
    const itemIndex = cart.items.findIndex((item) => {
      const itemProductId =
        typeof item.product === "object" && item.product !== null
          ? item.product.toString()
          : item.product;
      return itemProductId === productId;
    });

    if (itemIndex === -1) {
      throw new AppError("Item not found in cart", 404);
    }

    // Check stock
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    if (product.stockQuantity < quantity) {
      throw new AppError(`Only ${product.stockQuantity} items available`, 400);
    }

    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].price = product.discountPrice || product.price;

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

    // Populate and return
    await cart.populate("items.product", "name price stockQuantity images");

    res.json(ApiResponse.success(cart, "Cart updated"));
  },
);

// @desc    Remove item from cart
// @route   DELETE /api/v1/cart/remove/:productId
// @access  Private
export const removeFromCart = asyncHandler(
  async (req: Request, res: Response) => {
    const productId = req.params.productId;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      throw new AppError("Cart not found", 404);
    }

    // Filter out the item - handle both string and ObjectId comparison
    cart.items = cart.items.filter((item) => {
      const itemProductId =
        typeof item.product === "object" && item.product !== null
          ? item.product.toString()
          : item.product;
      return itemProductId !== productId;
    });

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
    await cart.populate("items.product", "name price stockQuantity images");

    res.json(ApiResponse.success(cart, "Item removed from cart"));
  },
);

// @desc    Clear cart
// @route   DELETE /api/v1/cart/clear
// @access  Private
export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (cart) {
    cart.items = [];
    cart.totalAmount = 0;
    cart.totalItems = 0;
    cart.couponCode = undefined;
    cart.discountAmount = 0;
    await cart.save();
  }

  res.json(ApiResponse.success(null, "Cart cleared"));
});
