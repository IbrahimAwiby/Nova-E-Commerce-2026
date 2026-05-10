import { Router, raw } from "express";
import {
  createPaymentIntent,
  confirmPayment,
  handleWebhook,
} from "../controllers/paymentController";
import { protect } from "../middlewares/authMiddleware";

const router = Router();

// Webhook route - MUST use raw body parser BEFORE the route
router.post("/webhook", raw({ type: "application/json" }), handleWebhook);

// Protected routes
router.post("/create-intent", protect, createPaymentIntent);
router.post("/confirm", protect, confirmPayment);

export default router;
