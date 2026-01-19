import User from "../models/user.model.js";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  forbiddenResponse,
} from "../utils/response.util.js";

/* =========================
   MASTER ADMIN CHECK (DB USER)
========================= */
const isMasterAdminDbUser = (user) => {
  if (!user) return false;

  return (
    user.email === `${process.env.MASTER_ADMIN_EMAIL}` ||
    user._id?.toString() === `${process.env.MASTER_ADMIN_ID}`
  );
};

/* =========================
   ROLE CHECK HELPERS
========================= */
const canAccessUsers = (req) =>
  req.user?.isMasterAdmin || req.user?.isSuperAdmin;

const canManageTargetUser = (req, targetUser) => {
  // 🚫 Nobody can touch master admin DB record
  if (isMasterAdminDbUser(targetUser)) return false;

  // Master admin (token) → full access
  if (req.user.isMasterAdmin) return true;

  // Super admin → only normal users
  if (req.user.isSuperAdmin && !targetUser.isSuperAdmin) return true;

  return false;
};

/* =========================
   GET ALL USERS
========================= */
export const getAllUsers = async (req, res) => {
  try {
    if (!canAccessUsers(req)) {
      return forbiddenResponse(res, "Access denied");
    }

    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    // 🔥 Remove master admin DB user
    let filteredUsers = users.filter(
      (u) => !isMasterAdminDbUser(u)
    );

    // Super admin should not see other super admins
    if (!req.user.isMasterAdmin) {
      filteredUsers = filteredUsers.filter(
        (u) => !u.isSuperAdmin
      );
    }

    return successResponse(res, filteredUsers, "Users fetched successfully");
  } catch (error) {
    console.error("Get users error:", error);
    return errorResponse(res, "Failed to fetch users", 500);
  }
};

/* =========================
   GET USER BY ID
========================= */
export const getUserById = async (req, res) => {
  try {
    if (!canAccessUsers(req)) {
      return forbiddenResponse(res, "Access denied");
    }

    const user = await User.findById(req.params.id)
      .select("-password")
      .lean();

    if (!user) {
      return notFoundResponse(res, "User not found");
    }

    // 🚫 Never expose master admin DB user
    if (isMasterAdminDbUser(user)) {
      return forbiddenResponse(res, "Access denied");
    }

    if (!canManageTargetUser(req, user)) {
      return forbiddenResponse(res, "Insufficient privileges");
    }

    return successResponse(res, user, "User fetched successfully");
  } catch (error) {
    console.error("Get user error:", error);
    return errorResponse(res, "Failed to fetch user", 500);
  }
};

/* =========================
   CREATE USER
========================= */
export const createUser = async (req, res) => {
  try {
    if (!canAccessUsers(req)) {
      return forbiddenResponse(res, "Access denied");
    }

    const { name, email, password, isSuperAdmin = false } = req.body;

    if (!name || !email || !password) {
      return validationErrorResponse(res, {}, "All fields are required");
    }

    // Only master admin (token) can create super admin
    if (isSuperAdmin && !req.user.isMasterAdmin) {
      return forbiddenResponse(
        res,
        "Only master admin can create super admins"
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 🚫 Block creating master admin via CRUD
    if (normalizedEmail === process.env.MASTER_ADMIN_EMAIL) {
      return forbiddenResponse(res, "Invalid operation");
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return errorResponse(res, "Email already in use", 400);
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      isSuperAdmin,
    });

    return successResponse(
      res,
      {
        id: user._id,
        name: user.name,
        email: user.email,
        isSuperAdmin: user.isSuperAdmin,
      },
      "User created successfully",
      201
    );
  } catch (error) {
    console.error("Create user error:", error);
    return errorResponse(res, "Failed to create user", 500);
  }
};

/* =========================
   UPDATE USER
========================= */
export const updateUser = async (req, res) => {
  try {
    if (!canAccessUsers(req)) {
      return forbiddenResponse(res, "Access denied");
    }

    const { id } = req.params;
    const { name, email, password, isSuperAdmin } = req.body;

    if (req.user.id === id) {
      return errorResponse(res, "Cannot update your own account", 400);
    }

    const user = await User.findById(id);
    if (!user) {
      return notFoundResponse(res, "User not found");
    }

    // 🚫 Master admin DB user is immutable
    if (isMasterAdminDbUser(user)) {
      return forbiddenResponse(res, "Access denied");
    }

    if (!canManageTargetUser(req, user)) {
      return forbiddenResponse(res, "Insufficient privileges");
    }

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();

      if (normalizedEmail === process.env.MASTER_ADMIN_EMAIL) {
        return forbiddenResponse(res, "Invalid operation");
      }

      const exists = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });
      if (exists) {
        return errorResponse(res, "Email already in use", 400);
      }

      user.email = normalizedEmail;
    }

    if (name) user.name = name.trim();
    if (password && password.length >= 6) {
      user.password = password;
    }

    // Only master admin can toggle super admin
    if (isSuperAdmin !== undefined) {
      if (!req.user.isMasterAdmin) {
        return forbiddenResponse(res, "Access denied");
      }
      user.isSuperAdmin = isSuperAdmin;
    }

    await user.save();

    return successResponse(
      res,
      {
        id: user._id,
        name: user.name,
        email: user.email,
        isSuperAdmin: user.isSuperAdmin,
      },
      "User updated successfully"
    );
  } catch (error) {
    console.error("Update user error:", error);
    return errorResponse(res, "Failed to update user", 500);
  }
};

/* =========================
   DELETE USER
========================= */
export const deleteUser = async (req, res) => {
  try {
    if (!canAccessUsers(req)) {
      return forbiddenResponse(res, "Access denied");
    }

    const { id } = req.params;

    if (req.user.id === id) {
      return errorResponse(res, "Cannot delete your own account", 400);
    }

    const user = await User.findById(id);
    if (!user) {
      return notFoundResponse(res, "User not found");
    }

    // 🚫 Master admin DB user is untouchable
    if (isMasterAdminDbUser(user)) {
      return forbiddenResponse(res, "Access denied");
    }

    if (!canManageTargetUser(req, user)) {
      return forbiddenResponse(res, "Insufficient privileges");
    }

    await user.deleteOne();

    return successResponse(res, null, "User deleted successfully");
  } catch (error) {
    console.error("Delete user error:", error);
    return errorResponse(res, "Failed to delete user", 500);
  }
};
