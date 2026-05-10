import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getAllOrders,
} from "../controllers/orderController";
import { protect, admin } from "../middlewares/authMiddleware";

const router = Router();

router.use(protect);

// User routes
router.post("/", createOrder);
router.get("/", getMyOrders);
router.get("/:id", getOrderById);
router.put("/:id/cancel", cancelOrder);

// Admin routes
router.get("/admin/all", admin, getAllOrders);
router.put("/:id/status", admin, updateOrderStatus);

export default router;
