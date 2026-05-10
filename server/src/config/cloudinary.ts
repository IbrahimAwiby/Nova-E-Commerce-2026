import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for Products - Support multiple files
const productStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 10);
    return {
      folder: "ecommerce/products",
      allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
      transformation: [
        { width: 1000, height: 1000, crop: "limit" },
        { quality: "auto" },
        { fetch_format: "auto" },
      ],
      public_id: `product_${timestamp}_${randomStr}`,
    };
  },
});

// Storage for Categories
const categoryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 10);
    return {
      folder: "ecommerce/categories",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [
        { width: 500, height: 500, crop: "limit" },
        { quality: "auto" },
      ],
      public_id: `category_${timestamp}_${randomStr}`,
    };
  },
});

// Storage for Users/Avatars
const avatarStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 10);
    return {
      folder: "ecommerce/avatars",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [
        { width: 200, height: 200, crop: "fill", gravity: "face" },
        { quality: "auto" },
        { fetch_format: "auto" },
      ],
      public_id: `avatar_${req.user?._id || "user"}_${timestamp}`,
    };
  },
});

// File filter for images
const imageFileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"));
  }
};

// Multer upload instances
export const uploadProductImage = multer({
  storage: productStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
    files: 5, // Maximum 5 files
  },
  fileFilter: imageFileFilter,
});

export const uploadCategoryImage = multer({
  storage: categoryStorage,
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB
  },
  fileFilter: imageFileFilter,
});

export const uploadAvatar = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB
  },
  fileFilter: imageFileFilter,
});

// Helper function to delete image from Cloudinary
export const deleteFromCloudinary = async (public_id: string) => {
  try {
    if (!public_id) return { result: "ok" };
    const result = await cloudinary.uploader.destroy(public_id);
    console.log("Cloudinary delete result:", public_id, result);
    return result;
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error);
    return { result: "error" };
  }
};

export default cloudinary;
