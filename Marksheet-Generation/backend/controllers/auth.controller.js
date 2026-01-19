import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
} from "../utils/response.util.js";

/* =========================
   TOKEN GENERATOR
========================= */
const generateToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return validationErrorResponse(res, {}, "Email and password required");
    }

    const normalizedEmail = email.toLowerCase().trim();

    /* =========================
       MASTER ADMIN (ENV)
    ========================= */
    if (
      normalizedEmail === `${process.env.MASTER_ADMIN_EMAIL}` &&
      password === `${process.env.MASTER_ADMIN_PASSWORD}`
    ) {
      let master = await User.findOne({ email: normalizedEmail });

      if (!master) {
        master = await User.create({
          name: `${process.env.MASTER_ADMIN_NAME}` || "Master Admin",
          email: normalizedEmail,
          password,
          isSuperAdmin: true,
        });
      }

      const token = generateToken({
        id: master._id,
        isSuperAdmin: true,
        isMasterAdmin: true,
      });

      return successResponse(res, {
        token,
        user: {
          id: master._id,
          name: master.name,
          email: master.email,
          isSuperAdmin: true,
          isMasterAdmin: true,
        },
      });
    }

    /* =========================
       NORMAL / SUPER ADMIN LOGIN
    ========================= */
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!user) {
      return unauthorizedResponse(res, "Invalid email or password");
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return unauthorizedResponse(res, "Invalid email or password");
    }

    const token = generateToken({
      id: user._id,
      isSuperAdmin: user.isSuperAdmin,
      isMasterAdmin: false,
    });

    return successResponse(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isSuperAdmin: user.isSuperAdmin,
        isMasterAdmin: false,
      },
    });
  } catch (error) {
    return errorResponse(res, "Login failed", 500);
  }
};
