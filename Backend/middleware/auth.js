import jwt from "jsonwebtoken";
import User from "../models/User.js";

const isAuth = async (req, res, next) => {
  try {
    // Token from cookie (primary), with Bearer token fallback.
    const cookieName = process.env.COOKIE_NAME || "token";
    const cookieToken = req.cookies?.[cookieName];
    const headerToken = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null;
    const token = cookieToken || headerToken;

    if (!token) {
      return res.status(400).json({
        message: "user does't have token",
      });
    }

    const verifyToken = jwt.verify(token, process.env.JWT_SECRET);

    if (!verifyToken) {
      return res.status(400).json({
        message: "user does't have valid token",
      });
    }

    // Support both old and new token payload keys.
    const userId = verifyToken.userId || verifyToken.id;
    const user = await User.findById(userId).select("_id name email role");

    if (!user) {
      return res.status(400).json({
        message: "user does't have valid token",
      });
    }

    req.userId = user._id.toString();
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export default isAuth;
export const auth = isAuth;
