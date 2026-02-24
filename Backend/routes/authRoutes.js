import express from "express";
import {
  register,
  login,
  logout,
  getProfile,
  getUsers,
} from "../controllers/authController.js";
import { auth } from "../middleware/auth.js";
import { isAdmin } from "../middleware/role.js";

const router = express.Router();

// Public routes for account creation and login.
router.post("/register", register);
router.post("/login", login);

// Auth routes that require valid token/cookie.
router.post("/logout", auth, logout);
router.get("/me", auth, getProfile);
router.get("/users", auth, isAdmin, getUsers);

export default router;
