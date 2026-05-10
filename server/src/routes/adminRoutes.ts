import { Router } from "express";
import {
  getDashboardStats,
  getAllUsers,
  toggleBlockUser,
  getSalesAnalytics,
} from "../controllers/adminController";
import { protect, admin } from "../middlewares/authMiddleware";

const router = Router();

router.use(protect, admin);

router.get("/dashboard", getDashboardStats);
router.get("/users", getAllUsers);
router.put("/users/:id/block", toggleBlockUser);
router.get("/analytics/sales", getSalesAnalytics);

export default router;
