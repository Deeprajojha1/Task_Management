import express from "express";
import {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateStatus,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import { auth } from "../middleware/auth.js";
import { isAdmin } from "../middleware/role.js";

const router = express.Router();

// Admin creates tasks and controls full task listing.
router.post("/", auth, isAdmin, createTask);
router.get("/", auth, isAdmin, getAllTasks);

// Logged-in user sees tasks assigned to them.
router.get("/my", auth, getMyTasks);
router.get("/:id", auth, getTaskById);

// Assignee/admin can update status; keep both routes for flexibility.
router.patch("/:id/status", auth, updateStatus);
router.put("/:id", auth, isAdmin, updateTask);

// Admin-only destructive action.
router.delete("/:id", auth, isAdmin, deleteTask);

export default router;
