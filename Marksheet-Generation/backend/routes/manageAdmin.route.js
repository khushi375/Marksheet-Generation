import express from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/manageAdmins.controller.js";
const router = express.Router();

// admin management routes (super admin only)
router.get("/all", getAllUsers);
router.get("/:id", getUserById);
router.post("/register", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
