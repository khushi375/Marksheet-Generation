import BranchSubject from "../models/branchSubject.model.js";
import StudentResult from "../models/studentResult.model.js";
import {
  buildMSBTESubject,
  formatIndianDate,
  mapSubjectsWithMaxMarks,
} from "../utils/msbteFormatter.js";
import { generateMarksheetPDF } from "../utils/download/generateMarksheetPdf.js";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
} from "../utils/response.util.js";

const getStudentResult = async (req, res) => {
  try {
    const { enrollmentNo } = req.params;

    if (!enrollmentNo || !enrollmentNo.trim()) {
      return errorResponse(res, "Enrollment number is required", 400);
    }

    const enrollment = enrollmentNo.trim().toUpperCase();

    /* ============================
       1️⃣ FETCH SUPER LATEST RESULT
    ============================ */
    const latestResult = await StudentResult.findOne({
      enrollmentNumber: enrollment,
    })
      .sort({
        declaredOn: -1,
        createdAt: -1,
        _id: -1,
      })
      .lean();

    if (!latestResult) {
      return notFoundResponse(
        res,
        "Result not found for this enrollment number"
      );
    }

    /* ============================
       2️⃣ FETCH BRANCH SUBJECT MASTER
    ============================ */
    const branchSubject = await BranchSubject.findOne({
      branch: latestResult.branch,
      branchCode: latestResult.branchCode,
      scheme: latestResult.scheme,
      semester: latestResult.semester,
      examination: latestResult.examination,
    }).lean();

    if (!branchSubject) {
      return notFoundResponse(res, "Branch subject configuration not found");
    }

    /* ============================
       3️⃣ BUILD SUBJECTS
    ============================ */
    const subjects = mapSubjectsWithMaxMarks(
      latestResult.subjects,
      branchSubject
    );

    /* ============================
       4️⃣ FINAL RESPONSE
    ============================ */
    return successResponse(
      res,
      {
        studentName: latestResult.studentName,
        enrollmentNumber: latestResult.enrollmentNumber,
        seatNumber: latestResult.seatNumber,
        branch: latestResult.branch,
        branchCode: latestResult.branchCode,
        scheme: latestResult.scheme,
        semester: latestResult.semester,
        examination: latestResult.examination,
        subjects,
        totals: {
          maxMarks: latestResult.totals.maxMarks,
          obtainedMarks: latestResult.totals.obtainedMarks,
          percentage: latestResult.totals.percentage,
          obtainedCredits: latestResult.totals.obtainedCredits,
        },
        resultStatus: latestResult.resultStatus,
        declaredOn: formatIndianDate(latestResult.declaredOn),
      },
      "Latest result retrieved successfully"
    );
  } catch (error) {
    console.error("getStudentResult error:", error);
    return errorResponse(res, "Failed to fetch result. Please try again.", 500);
  }
};

const getPdfFromResultData = async (req, res) => {
  try {
    const resultData = req.body;

    // Validation
    if (!resultData || !Array.isArray(resultData.subjects)) {
      return errorResponse(
        res,
        "Invalid result data. Subjects array is required.",
        400
      );
    }

    // Generate PDF
    const pdfBuffer = await generateMarksheetPDF(resultData, true);

    if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
      return errorResponse(
        res,
        "PDF generation failed. Please try again.",
        500
      );
    }

    // Set response headers
    res.writeHead(200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${
        resultData.enrollmentNumber || "marksheet"
      }.pdf"`,
      "Content-Length": pdfBuffer.length,
      "Cache-Control": "no-cache",
    });

    res.end(pdfBuffer);
  } catch (error) {
    console.error("PDF generation error:", error);

    if (!res.headersSent) {
      return errorResponse(
        res,
        "Failed to generate marksheet PDF. Please try again.",
        500
      );
    }
  }
};

export { getStudentResult, getPdfFromResultData };
