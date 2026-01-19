import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { unauthorizedResponse } from "./response.util.js";

export default async function ProtectRoutes(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return unauthorizedResponse(res, "Authentication token required");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user (minimal fields)
    const user = await User.findById(decoded.id)
      .select("-password")
      .lean();

    if (!user) {
      return unauthorizedResponse(res, "User not found");
    }

    // Attach role flags
    req.user = {
      id: user._id.toString(),
      email: user.email,
      isSuperAdmin: user.isSuperAdmin || false,
      isMasterAdmin: decoded.isMasterAdmin || false,
    };

    next();
  } catch (error) {
    return unauthorizedResponse(res, "Invalid or expired token");
  }
}
