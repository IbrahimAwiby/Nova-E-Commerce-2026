import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/config";
import User from "../models/User";
import { AppError } from "./errorHandler";
import asyncHandler from "../utils/asyncHandler";

// Extend Request interface
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// Protect routes
export const protect = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    let token: string | undefined;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      throw new AppError("Not authorized, no token", 401);
    }

    try {
      const decoded: any = jwt.verify(token, config.JWT_ACCESS_SECRET);
      req.user = await User.findById(decoded.userId).select("-password");

      if (!req.user) {
        throw new AppError("User not found", 404);
      }

      next();
    } catch (error) {
      throw new AppError("Not authorized, token failed", 401);
    }
  },
);

// Admin middleware
export const admin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    throw new AppError("Not authorized as admin", 403);
  }
};

// Optional auth (doesn't throw error if no token)
export const optionalAuth = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    let token: string | undefined;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      try {
        const decoded: any = jwt.verify(token, config.JWT_ACCESS_SECRET);
        req.user = await User.findById(decoded.userId).select("-password");
      } catch (error) {
        // Continue without user
      }
    }

    next();
  },
);
