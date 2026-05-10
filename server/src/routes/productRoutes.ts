import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductStats,
} from "../controllers/productController";
import {
  uploadProductImages,
  deleteProductImage,
} from "../controllers/uploadController";
import { protect, admin } from "../middlewares/authMiddleware";
import { uploadProductImage } from "../config/cloudinary";

const router = Router();

// Public routes
router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/stats", protect, admin, getProductStats);
router.get("/:id", getProduct);

// Admin routes
router.post("/", protect, admin, createProduct);
router.put("/:id", protect, admin, updateProduct);
router.delete("/:id", protect, admin, deleteProduct);

// Image routes - MAX 5 images
router.post(
  "/:id/images",
  protect,
  admin,
  (req, res, next) => {
    uploadProductImage.array("images", 5)(req, res, (err: any) => {
      if (err) {
        console.error("Multer upload error:", err);
        if (err.message === "Only image files are allowed!") {
          return res.status(400).json({
            success: false,
            message: "Only image files (jpg, jpeg, png, webp, gif) are allowed",
          });
        }
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            message: "File size too large. Maximum 5MB per file.",
          });
        }
        if (err.code === "LIMIT_FILE_COUNT") {
          return res.status(400).json({
            success: false,
            message: "Maximum 5 images allowed per upload.",
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message || "Error uploading images",
        });
      }
      next();
    });
  },
  uploadProductImages,
);

router.delete("/:id/images/:imageId", protect, admin, deleteProductImage);

export default router;
