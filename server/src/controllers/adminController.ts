import { Request, Response } from "express";
import User from "../models/User";
import Product from "../models/Product";
import Order from "../models/Order";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";

// @desc    Get dashboard statistics
// @route   GET /api/v1/admin/dashboard
// @access  Private/Admin
export const getDashboardStats = asyncHandler(
  async (req: Request, res: Response) => {
    const today = new Date();
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    // Get all counts
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      activeOrders,
      monthlyOrders,
      monthlyRevenue,
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: { $in: ["pending", "processing"] } }),
      Order.countDocuments({ createdAt: { $gte: thisMonth } }),
      Order.aggregate([
        {
          $match: {
            isPaid: true,
            createdAt: { $gte: thisMonth },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ]),
    ]);

    // Revenue data for charts (last 6 months)
    const revenueChart = await Order.aggregate([
      {
        $match: {
          isPaid: true,
          createdAt: {
            $gte: new Date(today.getFullYear(), today.getMonth() - 5, 1),
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Top products
    const topProducts = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.name" },
          totalSold: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
    ]);

    // Recent orders
    const recentOrders = await Order.find()
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json(
      ApiResponse.success({
        stats: {
          totalUsers,
          totalProducts,
          totalOrders,
          activeOrders,
          monthlyOrders,
          monthlyRevenue: monthlyRevenue[0]?.total || 0,
        },
        revenueChart,
        topProducts,
        recentOrders,
      }),
    );
  },
);

// @desc    Get all users (Admin)
// @route   GET /api/v1/admin/users
// @access  Private/Admin
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const query: any = {};

  if (req.query.search) {
    query.$or = [
      { firstName: { $regex: req.query.search, $options: "i" } },
      { lastName: { $regex: req.query.search, $options: "i" } },
      { email: { $regex: req.query.search, $options: "i" } },
    ];
  }

  if (req.query.role) {
    query.role = req.query.role;
  }

  if (req.query.isBlocked) {
    query.isBlocked = req.query.isBlocked === "true";
  }

  const users = await User.find(query)
    .select("-password -refreshToken")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await User.countDocuments(query);

  res.json(
    ApiResponse.success({
      users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    }),
  );
});

// @desc    Block/Unblock user
// @route   PUT /api/v1/admin/users/:id/block
// @access  Private/Admin
export const toggleBlockUser = asyncHandler(
  async (req: Request, res: Response) => {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json(ApiResponse.error("User not found"));
    }

    if (user.role === "admin") {
      return res
        .status(400)
        .json(ApiResponse.error("Cannot block admin users"));
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json(
      ApiResponse.success(
        user,
        `User ${user.isBlocked ? "blocked" : "unblocked"}`,
      ),
    );
  },
);

// @desc    Get sales analytics
// @route   GET /api/v1/admin/analytics/sales
// @access  Private/Admin
export const getSalesAnalytics = asyncHandler(
  async (req: Request, res: Response) => {
    const days = parseInt(req.query.days as string) || 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const dailySales = await Order.aggregate([
      {
        $match: {
          isPaid: true,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
          avgOrderValue: { $avg: "$totalAmount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const summary = await Order.aggregate([
      {
        $match: {
          isPaid: true,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: "$totalAmount" },
        },
      },
    ]);

    res.json(
      ApiResponse.success({
        summary: summary[0] || {
          totalRevenue: 0,
          totalOrders: 0,
          avgOrderValue: 0,
        },
        dailySales,
      }),
    );
  },
);
