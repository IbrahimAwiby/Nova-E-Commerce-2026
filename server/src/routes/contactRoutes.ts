import { Router } from "express";
import {
  submitContact,
  getAllContacts,
  getContactById,
  replyToContact,
  updateContactStatus,
  deleteContact,
  getContactStats,
} from "../controllers/contactController";
import { protect, admin, optionalAuth } from "../middlewares/authMiddleware";

const router = Router();

// Public route - anyone can submit contact form (optional auth)
router.post("/", optionalAuth, submitContact);

// Admin routes
router.get("/", protect, admin, getAllContacts);
router.get("/stats", protect, admin, getContactStats);
router.get("/:id", protect, admin, getContactById);
router.post("/:id/reply", protect, admin, replyToContact);
router.patch("/:id/status", protect, admin, updateContactStatus);
router.delete("/:id", protect, admin, deleteContact);

export default router;
