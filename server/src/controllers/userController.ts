import { Request, Response } from "express";
import User from "../models/User";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";

// @desc    Get all users (Admin only)
// @route   GET /api/v1/users
// @access  Private/Admin
export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const users = await User.find()
    .select("-refreshToken -password")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await User.countDocuments();

  res.json(
    ApiResponse.success({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    }),
  );
});

// @desc    Get user by ID
// @route   GET /api/v1/users/:id
// @access  Private/Admin
export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).select(
    "-refreshToken -password",
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json(ApiResponse.success(user));
});

// @desc    Update user (Admin)
// @route   PUT /api/v1/users/:id
// @access  Private/Admin
export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { firstName, lastName, email, role, isBlocked } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  user.firstName = firstName || user.firstName;
  user.lastName = lastName || user.lastName;
  user.email = email || user.email;
  user.role = role || user.role;

  if (isBlocked !== undefined) {
    user.isBlocked = isBlocked;
  }

  const updatedUser = await user.save();

  res.json(ApiResponse.success(updatedUser, "User updated"));
});

// @desc    Delete user (Admin)
// @route   DELETE /api/v1/users/:id
// @access  Private/Admin
export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json(ApiResponse.success(null, "User deleted"));
});

// @desc    Add address
// @route   POST /api/v1/users/address
// @access  Private
export const addAddress = asyncHandler(async (req: Request, res: Response) => {
  const { street, city, state, country, zipCode, isDefault } = req.body;

  // Validate required fields
  if (!street || !city || !state || !country || !zipCode) {
    throw new AppError("All address fields are required", 400);
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // If this is default, remove default from others
  if (isDefault) {
    user.addresses.forEach((addr: any) => (addr.isDefault = false));
  }

  // If first address, make it default automatically
  const makeDefault = user.addresses.length === 0 ? true : isDefault || false;

  user.addresses.push({
    street,
    city,
    state,
    country,
    zipCode,
    isDefault: makeDefault,
  });

  await user.save();

  res.status(201).json(ApiResponse.success(user.addresses, "Address added"));
});

// @desc    Update address
// @route   PUT /api/v1/users/address/:addressId
// @access  Private
export const updateAddress = asyncHandler(
  async (req: Request, res: Response) => {
    const { street, city, state, country, zipCode, isDefault } = req.body;
    const { addressId } = req.params;

    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    // Find the address
    const address = user.addresses.find(
      (addr: any) => addr._id.toString() === addressId,
    );

    if (!address) {
      throw new AppError("Address not found", 404);
    }

    // If setting as default, remove default from others
    if (isDefault) {
      user.addresses.forEach((addr: any) => (addr.isDefault = false));
    }

    // Update address fields
    if (street) address.street = street;
    if (city !== undefined) address.city = city;
    if (state !== undefined) address.state = state;
    if (country !== undefined) address.country = country;
    if (zipCode !== undefined) address.zipCode = zipCode;
    if (isDefault !== undefined) address.isDefault = isDefault;

    await user.save();

    res.json(ApiResponse.success(user.addresses, "Address updated"));
  },
);

// @desc    Get addresses
// @route   GET /api/v1/users/addresses
// @access  Private
export const getAddresses = asyncHandler(
  async (req: Request, res: Response) => {
    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    res.json(ApiResponse.success(user.addresses));
  },
);

// @desc    Delete address
// @route   DELETE /api/v1/users/address/:addressId
// @access  Private
export const deleteAddress = asyncHandler(
  async (req: Request, res: Response) => {
    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    const addressExists = user.addresses.find(
      (addr: any) => addr._id.toString() === req.params.addressId,
    );

    if (!addressExists) {
      throw new AppError("Address not found", 404);
    }

    user.addresses = user.addresses.filter(
      (addr: any) => addr._id.toString() !== req.params.addressId,
    );

    await user.save();

    res.json(ApiResponse.success(user.addresses, "Address removed"));
  },
);
