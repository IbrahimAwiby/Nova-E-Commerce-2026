import { Router } from "express";
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  addAddress,
  getAddresses,
  deleteAddress,
  updateAddress,
} from "../controllers/userController";
import {
  uploadUserAvatar,
  deleteUserAvatar,
} from "../controllers/uploadController";
import { protect, admin } from "../middlewares/authMiddleware";
import { uploadAvatar } from "../config/cloudinary";

const router = Router();

router.use(protect);

// User address routes
router.post("/address", addAddress);
router.get("/addresses", getAddresses);
router.delete("/address/:addressId", deleteAddress);

// Avatar routes
router.post("/avatar", uploadAvatar.single("avatar"), uploadUserAvatar);
router.delete("/avatar", deleteUserAvatar);

// Admin routes
router.get("/", admin, getUsers);
router.get("/:id", admin, getUserById);
router.put("/:id", admin, updateUser);
router.put("/address/:addressId", updateAddress);

router.delete("/:id", admin, deleteUser);

export default router;
