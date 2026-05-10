import { Router } from "express";
import {
  getCategories,
  getCategory,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController";
import {
  uploadCategoryImage,
  deleteCategoryImage,
} from "../controllers/uploadController";
import { protect, admin } from "../middlewares/authMiddleware";
import { uploadCategoryImage as uploadImage } from "../config/cloudinary";

const router = Router();

// Public routes
router.get("/", getCategories);
router.get("/slug/:slug", getCategoryBySlug);
router.get("/:id", getCategory);

// Admin routes
router.post("/", protect, admin, createCategory);
router.put("/:id", protect, admin, updateCategory);
router.delete("/:id", protect, admin, deleteCategory);

// Image routes
router.post(
  "/:id/image",
  protect,
  admin,
  uploadImage.single("image"),
  uploadCategoryImage,
);
router.delete("/:id/image", protect, admin, deleteCategoryImage);

export default router;
