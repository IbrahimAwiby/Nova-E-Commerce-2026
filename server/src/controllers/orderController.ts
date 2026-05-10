import { Request, Response } from "express";
import Order from "../models/Order";
import Product from "../models/Product";
import Cart from "../models/Cart";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";

// @desc    Create new order
// @route   POST /api/v1/orders
// @access  Private
export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const {
    items,
    shippingAddress,
    paymentMethod,
    taxPrice = 0,
    shippingPrice = 0,
  } = req.body;

  if (!items || items.length === 0) {
    throw new AppError("No order items", 400);
  }

  // Calculate total and verify stock
  let totalAmount = 0;

  for (const item of items) {
    const product = await Product.findById(item.product);

    if (!product) {
      throw new AppError(`Product not found: ${item.product}`, 404);
    }

    if (product.stockQuantity < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`,
        400,
      );
    }

    totalAmount += item.price * item.quantity;
  }

  totalAmount += taxPrice + shippingPrice;

  // Create order
  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod,
    taxPrice,
    shippingPrice,
    totalAmount,
  });

  // Update stock
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stockQuantity: -item.quantity },
    });
  }

  // Clear cart
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], totalAmount: 0, totalItems: 0 },
  );

  res.status(201).json(ApiResponse.success(order, "Order created"));
});

// @desc    Get user orders
// @route   GET /api/v1/orders
// @access  Private
export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Order.countDocuments({ user: req.user._id });

  res.json(
    ApiResponse.success({
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    }),
  );
});

// @desc    Get order by ID
// @route   GET /api/v1/orders/:id
// @access  Private
export const getOrderById = asyncHandler(
  async (req: Request, res: Response) => {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "firstName lastName email",
    );

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // Check if order belongs to user or user is admin
    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      throw new AppError("Not authorized", 403);
    }

    res.json(ApiResponse.success(order));
  },
);

// @desc    Update order status (Admin)
// @route   PUT /api/v1/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { orderStatus } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError("Order not found", 404);
    }

    order.orderStatus = orderStatus;

    if (orderStatus === "delivered") {
      order.deliveredAt = new Date();
      order.isPaid = true;
      order.paidAt = new Date();
    }

    if (orderStatus === "cancelled") {
      order.cancelledAt = new Date();
      // Restore stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stockQuantity: item.quantity },
        });
      }
    }

    await order.save();

    res.json(ApiResponse.success(order, "Order status updated"));
  },
);

// @desc    Cancel order (User)
// @route   PUT /api/v1/orders/:id/cancel
// @access  Private
export const cancelOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (order.user.toString() !== req.user._id.toString()) {
    throw new AppError("Not authorized", 403);
  }

  if (order.orderStatus !== "pending") {
    throw new AppError("Order cannot be cancelled", 400);
  }

  order.orderStatus = "cancelled";
  order.cancelledAt = new Date();

  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stockQuantity: item.quantity },
    });
  }

  await order.save();

  res.json(ApiResponse.success(order, "Order cancelled"));
});

// @desc    Get all orders (Admin)
// @route   GET /api/v1/orders/admin
// @access  Private/Admin
export const getAllOrders = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    let query: any = {};

    // Filter by status
    if (req.query.status) {
      query.orderStatus = req.query.status;
    }

    // Filter by payment status
    if (req.query.isPaid) {
      query.isPaid = req.query.isPaid === "true";
    }

    const orders = await Order.find(query)
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(query);

    res.json(
      ApiResponse.success({
        orders,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      }),
    );
  },
);
