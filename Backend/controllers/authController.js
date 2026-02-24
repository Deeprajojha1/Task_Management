import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import validator from "validator";
import User from "../models/User.js";

const VALID_ROLES = ["ADMIN", "EMPLOYEE"];
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/;

// Cookie options are set to secure and sameSite=none in production for cross-site support, and lax for local development.
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  const cookieDays = Number(process.env.COOKIE_EXPIRE || 7);

  return {
    // httpOnly blocks frontend JS from reading the token and reduces XSS impact.
    httpOnly: true,
    // secure=true sends cookie only over HTTPS in production.
    secure: isProduction,
    // none is required for secure cross-site cookies; lax works for local same-site.
    sameSite: isProduction ? "none" : "lax",
    maxAge: cookieDays * 24 * 60 * 60 * 1000,
  };
};

// Token includes user ID and role for frontend use and authorization checks.
const signToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "7d",
    }
  );
};

// Register validation checks presence, format, strength, and role validity.
const validateRegisterPayload = (payload) => {
  const errors = {};

  if (!payload.name || !payload.name.trim()) {
    errors.name = "Name is required";
  } else if (!validator.isLength(payload.name.trim(), { min: 2, max: 50 })) {
    errors.name = "Name must be 2 to 50 characters";
  }

  if (!payload.email || !validator.isEmail(String(payload.email))) {
    errors.email = "Valid email is required";
  }

  if (!payload.password || !PASSWORD_REGEX.test(String(payload.password))) {
    errors.password =
      "Password must be 8-64 chars with upper, lower, number, special char";
  }

  if (payload.role && !VALID_ROLES.includes(payload.role)) {
    errors.role = `Role must be one of: ${VALID_ROLES.join(", ")}`;
  }

  return errors;
};

// Login validation is simpler since we just check presence and format, not strength or role.
const validateLoginPayload = (payload) => {
  const errors = {};

  if (!payload.email || !validator.isEmail(String(payload.email))) {
    errors.email = "Valid email is required";
  }

  if (!payload.password || !String(payload.password).trim()) {
    errors.password = "Password is required";
  }

  return errors;
};

// Return Data
const buildSafeUser = (userDoc) => {
  // Return only frontend-safe fields.
  return {
    id: userDoc._id,
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    createdAt: userDoc.createdAt,
    updatedAt: userDoc.updatedAt,
  };
};

// Register User
export const register = async (req, res) => {
  try {
    const errors = validateRegisterPayload(req.body || {});

    if (Object.keys(errors).length) {
      return res.status(400).json({
        message: "Validation failed",
        errors,
      });
    }

    const name = req.body.name.trim();
    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);
    const role = req.body.role || "EMPLOYEE";

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // Password hash controller me banaya ja raha hai (model me nahi).
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = signToken(user);
    const cookieName = process.env.COOKIE_NAME || "token";

    res.cookie(cookieName, token, getCookieOptions());

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: buildSafeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

// Login User
export const login = async (req, res) => {
  try {
    const errors = validateLoginPayload(req.body || {});

    if (Object.keys(errors).length) {
      return res.status(400).json({
        message: "Validation failed",
        errors,
      });
    }

    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = signToken(user);
    const cookieName = process.env.COOKIE_NAME || "token";

    res.cookie(cookieName, token, getCookieOptions());

    return res.status(200).json({
      message: "Login successful",
      token,
      user: buildSafeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

// Logout User
export const logout = (_req, res) => {
  const cookieName = process.env.COOKIE_NAME || "token";

  res.clearCookie(cookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  return res.status(200).json({
    message: "Logged out successfully",
  });
};

// Get User Profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user: buildSafeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch profile",
      error: error.message,
    });
  }
};

// List users (admin only)
export const getUsers = async (req, res) => {
  try {
    const query = {};

    if (req.query.role && VALID_ROLES.includes(req.query.role)) {
      query.role = req.query.role;
    }

    const users = await User.find(query)
      .select("_id name email role createdAt updatedAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: users.length,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};
