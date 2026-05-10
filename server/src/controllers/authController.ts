import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User";
import { AppError } from "../middlewares/errorHandler";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/generateToken";
import { config } from "../config/config";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../utils/emailService";

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { firstName, lastName, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new AppError("User already exists", 400);
  }

  const user = await User.create({ firstName, lastName, email, password });

  // Generate verification token and send email
  const verificationToken = user.createVerificationToken();
  await user.save({ validateBeforeSave: false });

  // Send verification email (don't await - fire and forget)
  sendVerificationEmail(user.email, user.firstName, verificationToken)
    .then(() => console.log("Verification email sent"))
    .catch((err) => console.error("Failed to send verification email:", err));

  // Generate tokens
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json(
    ApiResponse.success(
      {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        accessToken,
      },
      "Registration successful. Please check your email to verify your account.",
    ),
  );
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Check for user
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  // Check password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError("Invalid credentials", 401);
  }

  // Check if blocked
  if (user.isBlocked) {
    throw new AppError("Account is blocked. Contact support.", 403);
  }

  // Generate tokens
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  // Save refresh token
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // Set refresh token in cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json(
    ApiResponse.success(
      {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        accessToken,
      },
      "Login successful",
    ),
  );
});

// @desc    Logout user
// @route   POST /api/v1/auth/logout
// @access  Private
export const logout = asyncHandler(async (req: Request, res: Response) => {
  // Clear refresh token in DB
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: "" });
  }

  // Clear cookie
  res.clearCookie("refreshToken");

  res.json(ApiResponse.success(null, "Logged out successfully"));
});

// @desc    Refresh token
// @route   POST /api/v1/auth/refresh-token
// @access  Public
export const refreshToken = asyncHandler(
  async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      throw new AppError("No refresh token", 401);
    }

    // Verify refresh token
    const decoded: any = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);

    // Find user with this refresh token
    const user = await User.findById(decoded.userId);
    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError("Invalid refresh token", 401);
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    // Update refresh token in DB
    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    // Set new cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json(
      ApiResponse.success(
        {
          accessToken: newAccessToken,
        },
        "Token refreshed",
      ),
    );
  },
);

// @desc    Get current user profile
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user._id).select("-refreshToken");
  res.json(ApiResponse.success(user, "Profile retrieved"));
});

// @desc    Update profile
// @route   PUT /api/v1/auth/profile
// @access  Private
export const updateProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const { firstName, lastName, phone } = req.body;

    // Validate phone if provided
    if (phone && phone.trim() !== "") {
      const phoneRegex = /^\+?[\d\s\-\(\)]{7,20}$/;
      if (!phoneRegex.test(phone)) {
        throw new AppError("Please provide a valid phone number", 400);
      }
    }

    // Build update object
    const updateData: any = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    }).select("-refreshToken");

    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.json(ApiResponse.success(user, "Profile updated"));
  },
);

// @desc    Change password
// @route   PUT /api/v1/auth/change-password
// @access  Private
export const changePassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    // Check current password
    const isMatch = await user!.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError("Current password is incorrect", 400);
    }

    user!.password = newPassword;
    await user!.save();

    res.json(ApiResponse.success(null, "Password changed successfully"));
  },
);

// @desc    Verify email
// @route   GET /api/v1/auth/verify-email/:token
// @access  Public
export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new AppError("Invalid or expired verification token", 400);
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save({ validateBeforeSave: false });

  res.json(ApiResponse.success(null, "Email verified successfully"));
});

// @desc    Forgot password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal if user exists (security)
      res.json(
        ApiResponse.success(
          null,
          "If that email exists, a reset link has been sent",
        ),
      );
      return;
    }

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    // Send email
    try {
      await sendPasswordResetEmail(user.email, user.firstName, resetToken);
      res.json(ApiResponse.success(null, "Password reset email sent"));
    } catch (error) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new AppError("Error sending email. Please try again.", 500);
    }
  },
);

// @desc    Reset password
// @route   POST /api/v1/auth/reset-password/:token
// @access  Public
export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new AppError("Invalid or expired reset token", 400);
    }

    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json(ApiResponse.success(null, "Password reset successful"));
  },
);

// @desc    Resend verification email
// @route   POST /api/v1/auth/resend-verification
// @access  Public
export const resendVerification = asyncHandler(
  async (req: Request, res: Response) => {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      res.json(
        ApiResponse.success(
          null,
          "If that email exists, a verification email has been sent",
        ),
      );
      return;
    }

    if (user.isVerified) {
      throw new AppError("Email is already verified", 400);
    }

    const verificationToken = user.createVerificationToken();
    await user.save({ validateBeforeSave: false });

    try {
      await sendVerificationEmail(
        user.email,
        user.firstName,
        verificationToken,
      );
      res.json(ApiResponse.success(null, "Verification email sent"));
    } catch (error) {
      user.verificationToken = undefined;
      user.verificationTokenExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new AppError("Error sending email. Please try again.", 500);
    }
  },
);
