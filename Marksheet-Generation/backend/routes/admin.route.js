import express from "express";
import { excelUpload } from "../utils/upload/multer.util.js";
import {
  uploadSemesterResult,
  getStudentResultAllSem,
  getPdfFromResultData,
  getZipDownloadOptions,
  downloadStudentAllSemZip,
  downloadWholeSemesterZip,
} from "../controllers/admin.controller.js";
const router = express.Router();

// upload and view routes
router.post("/upload", excelUpload.single("file"), uploadSemesterResult);
router.get("/:enrollmentNo", getStudentResultAllSem);

// download routes
router.post("/:enrollmentNo/pdf", getPdfFromResultData);
router.get("/:enrollmentNo/zip", downloadStudentAllSemZip);
router.get("/zip/options", getZipDownloadOptions);
router.post("/semester/zip", downloadWholeSemesterZip);

export default router;
