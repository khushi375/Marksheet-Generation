import express from "express";
import {
  getStudentResult,
  getPdfFromResultData,
} from "../controllers/student.controller.js";
const router = express.Router();

// view route
router.get("/:enrollmentNo", getStudentResult);

// download route
router.post("/:enrollmentNo/pdf", getPdfFromResultData);

export default router;
