import archiver from "archiver";
import fs from "fs";
import BranchSubject from "../models/branchSubject.model.js";
import StudentResult from "../models/studentResult.model.js";
import User from "../models/user.model.js";
import { parseCompleteMSBTEResultExcel } from "../utils/upload/parseCompleteMSBTEResultExcel.js";
import { mapParsedResultToDBFormat } from "../utils/upload/mapParsedResultToDBFormat.js";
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
  validationErrorResponse,
  forbiddenResponse,
} from "../utils/response.util.js";
const CONCURRENCY = 4; // 🔑 SAFE parallel PDF generation

const uploadSemesterResult = async (req, res) => {
  try {
    /* =========================
       FILE VALIDATION
    ========================= */
    if (!req.file) {
      return errorResponse(res, "Excel file is required", 400);
    }

    const { semester, examination } = req.body;

    if (!semester || !examination) {
      return validationErrorResponse(
        res,
        {
          semester: !semester ? "Semester is required" : undefined,
          examination: !examination ? "Examination is required" : undefined,
        },
        "Semester and examination are required"
      );
    }

    /* =========================
       PARSE EXCEL
    ========================= */
    const parsedData = parseCompleteMSBTEResultExcel(
      req.file.path,
      semester,
      examination
    );

    if (!parsedData.length) {
      return errorResponse(res, "No valid data found in Excel", 400);
    }

    const invalidRows = parsedData.flatMap((b) => b.invalidRows || []);

    const { branchSubjects, studentResults } =
      mapParsedResultToDBFormat(parsedData);

    if (!studentResults.length) {
      return errorResponse(res, "No valid student results found", 400, {
        invalidRows,
      });
    }

    /* =========================
       UPSERT BRANCH SUBJECTS
    ========================= */
    if (branchSubjects.length) {
      const branchOps = branchSubjects.map((bs) => ({
        updateOne: {
          filter: {
            branch: bs.branch,
            branchCode: bs.branchCode,
            scheme: bs.scheme,
            semester: bs.semester,
            examination: bs.examination,
          },
          update: { $setOnInsert: bs },
          upsert: true,
        },
      }));

      await BranchSubject.bulkWrite(branchOps, { ordered: false });
    }

    /* =========================
   INSERT STUDENT RESULTS
   (FULLY ROBUST & SAFE)
========================= */

    let insertedCount = 0;
    let duplicateCount = 0;
    let failedCount = 0;

    try {
      const insertedDocs = await StudentResult.insertMany(studentResults, {
        ordered: false,
      });

      // If no error → all inserted
      insertedCount = insertedDocs.length;
    } catch (err) {
      if (err.name === "BulkWriteError" || err.code === 11000) {
        const writeErrors = err.writeErrors || [];

        // 🔥 THIS IS THE KEY FIX
        insertedCount = studentResults.length - writeErrors.length;

        for (const we of writeErrors) {
          if (we.err.code === 11000) {
            console.log("duplicate error occured", we)
            duplicateCount++;
          } else {
            console.log("falied occured", we)

            failedCount++;
          }
        }
      } else {
        throw err;
      }
    }

    console.log("after student inserted -> ", {
      insertedCount,
      duplicateCount,
      failedCount,
    });
    /* =========================
       SUCCESS RESPONSE
    ========================= */
    return successResponse(
      res,
      {
        summary: {
          branches: branchSubjects.length,
          studentsInserted: insertedCount,
          duplicateResults: duplicateCount,
          failedResults: failedCount,
          invalidRows: invalidRows.length,
        },
        invalidRows,
      },
      "Semester result uploaded successfully",
      201
    );
  } catch (error) {
    console.error("Upload Semester Result Error:", error);
    return errorResponse(res, "Failed to upload semester result", 500);
  } finally {
    /* =========================
       CLEANUP TEMP FILE
    ========================= */
    if (req.file?.path) {
      fs.unlink(req.file.path, () => {});
    }
  }
};

const getStudentResultAllSem = async (req, res) => {
  try {
    const { enrollmentNo } = req.params;

    if (!enrollmentNo || !enrollmentNo.trim()) {
      return errorResponse(res, "Enrollment number is required", 400);
    }

    const enrollment = enrollmentNo.trim().toUpperCase();

    const results = await StudentResult.find({
      enrollmentNumber: enrollment,
    })
      .sort({ declaredOn: -1 })
      .lean();

    if (!results.length) {
      return notFoundResponse(
        res,
        "No results found for this enrollment number"
      );
    }

    /* ============================
       FETCH BRANCH SUBJECT CONFIGS
    ============================ */
    const uniqueKeys = [
      ...new Map(
        results.map((r) => [
          `${r.branch}|${r.branchCode}|${r.scheme}|${r.semester}|${r.examination}`,
          {
            branch: r.branch,
            branchCode: r.branchCode,
            scheme: r.scheme,
            semester: r.semester,
            examination: r.examination,
          },
        ])
      ).values(),
    ];

    const branchSubjects = await BranchSubject.find({
      $or: uniqueKeys,
    }).lean();

    const branchSubjectMap = new Map();
    branchSubjects.forEach((bs) => {
      const key = `${bs.branch}|${bs.branchCode}|${bs.scheme}|${bs.semester}|${bs.examination}`;
      branchSubjectMap.set(key, bs);
    });

    /* ============================
       BUILD FINAL RESPONSE
    ============================ */
    const finalResponse = [];

    for (const result of results) {
      const key = `${result.branch}|${result.branchCode}|${result.scheme}|${result.semester}|${result.examination}`;
      const branchSubject = branchSubjectMap.get(key);

      if (!branchSubject) continue;

      const subjects = mapSubjectsWithMaxMarks(result.subjects, branchSubject);

      finalResponse.push({
        studentName: result.studentName,
        enrollmentNumber: result.enrollmentNumber,
        seatNumber: result.seatNumber,
        branch: result.branch,
        branchCode: result.branchCode,
        scheme: result.scheme,
        semester: result.semester,
        examination: result.examination,
        subjects,
        totals: result.totals,
        resultStatus: result.resultStatus,
        declaredOn: formatIndianDate(result.declaredOn),
      });
    }

    return successResponse(
      res,
      finalResponse,
      "Results retrieved successfully"
    );
  } catch (err) {
    console.error("getStudentResultAllSem error:", err);
    return errorResponse(
      res,
      "Failed to fetch student results. Please try again.",
      500
    );
  }
};

const getPdfFromResultData = async (req, res) => {
  try {
    const resultData = req.body;
    if (!resultData || !Array.isArray(resultData.subjects)) {
      return errorResponse(
        res,
        "Invalid result data. Subjects array is required.",
        400
      );
    }

    const pdfBuffer = await generateMarksheetPDF(resultData);

    if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
      return errorResponse(
        res,
        "PDF generation failed. Please try again.",
        500
      );
    }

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

const downloadStudentAllSemZip = async (req, res) => {
  try {
    const { enrollmentNo } = req.params;

    if (!enrollmentNo || !enrollmentNo.trim()) {
      return errorResponse(res, "Enrollment number is required", 400);
    }

    const enrollment = enrollmentNo.trim().toUpperCase();

    const results = await StudentResult.find({
      enrollmentNumber: enrollment,
    })
      .sort({ declaredOn: -1 })
      .lean();

    if (!results.length) {
      return notFoundResponse(
        res,
        "No results found for this enrollment number"
      );
    }

    /* ============================
       FETCH BRANCH SUBJECT CONFIGS
    ============================ */
    const uniqueKeys = [
      ...new Map(
        results.map((r) => [
          `${r.branch}|${r.branchCode}|${r.scheme}|${r.semester}|${r.examination}`,
          {
            branch: r.branch,
            branchCode: r.branchCode,
            scheme: r.scheme,
            semester: r.semester,
            examination: r.examination,
          },
        ])
      ).values(),
    ];

    const branchSubjects = await BranchSubject.find({
      $or: uniqueKeys,
    }).lean();

    const branchSubjectMap = new Map();
    branchSubjects.forEach((bs) => {
      const key = `${bs.branch}|${bs.branchCode}|${bs.scheme}|${bs.semester}|${bs.examination}`;
      branchSubjectMap.set(key, bs);
    });

    /* ============================
       BUILD PDF DATA
    ============================ */
    const pdfPayloads = [];

    for (const result of results) {
      const key = `${result.branch}|${result.branchCode}|${result.scheme}|${result.semester}|${result.examination}`;
      const branchSubject = branchSubjectMap.get(key);

      if (!branchSubject) continue;

      const subjects = mapSubjectsWithMaxMarks(result.subjects, branchSubject);

      pdfPayloads.push({
        studentName: result.studentName,
        enrollmentNumber: result.enrollmentNumber,
        seatNumber: result.seatNumber,
        branch: result.branch,
        branchCode: result.branchCode,
        scheme: result.scheme,
        semester: result.semester,
        examination: result.examination,
        subjects,
        totals: result.totals,
        resultStatus: result.resultStatus,
        declaredOn: formatIndianDate(result.declaredOn),
      });
    }

    if (!pdfPayloads.length) {
      return notFoundResponse(res, "No valid semester data found");
    }

    /* ============================
       ZIP STREAM SETUP
    ============================ */
    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${enrollment}_ALL_SEM_MARKSHEETS.zip`
    );

    const archive = archiver("zip", { zlib: { level: 6 } });

    archive.on("error", (err) => {
      console.error("Archiver error:", err);
      if (!res.headersSent) res.status(500).end();
    });

    // cancel download support
    req.on("close", () => {
      console.log("Client cancelled ZIP download");
      archive.abort();
    });

    archive.pipe(res);

    /* ============================
       PDF GENERATION + ZIP
    ============================ */
    for (const semResult of pdfPayloads) {
      const pdfBuffer = await generateMarksheetPDF(semResult);

      if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length === 0) {
        throw new Error(`PDF failed for SEM ${semResult.semester}`);
      }

      const safeExam = semResult.examination.replace(/\s+/g, "_");
      const fileName = `SEM_${semResult.semester}_${safeExam}.pdf`;

      archive.append(pdfBuffer, { name: fileName });
    }

    await archive.finalize();
  } catch (error) {
    console.error("ZIP generation error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        status: false,
        message: "Failed to generate marksheet ZIP",
        error: error.message,
      });
    }
  }
};

const getZipDownloadOptions = async (req, res) => {
  try {
    const studentCounts = await StudentResult.aggregate([
      {
        $group: {
          _id: {
            branch: "$branch",
            branchCode: "$branchCode",
            scheme: "$scheme",
            semester: "$semester",
            examination: "$examination",
          },
          resultCount: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map();
    for (const row of studentCounts) {
      const key = [
        row._id.branch,
        row._id.branchCode,
        row._id.scheme,
        row._id.semester,
        row._id.examination.toUpperCase().trim(),
      ].join("|");

      countMap.set(key, row.resultCount);
    }

    const branchResponse = await BranchSubject.find().lean();

    const data = branchResponse.map((b) => {
      const exam = b.examination.toUpperCase().trim();
      const examination = exam.replace(
        /^(WINTER|SUMMER)[\s_-]*([0-9]{4})$/,
        "$1 $2"
      );

      const countKey = [
        b.branch,
        b.branchCode,
        b.scheme,
        b.semester,
        examination,
      ].join("|");

      return {
        key: `${b.branchCode}_${b.scheme}_${b.semester}_${examination}`,
        branch: b.branch,
        branchCode: b.branchCode,
        scheme: b.scheme,
        semester: b.semester,
        examination,
        resultCount: countMap.get(countKey) || 0,
      };
    });

    return successResponse(res, data, "ZIP options retrieved successfully");
  } catch (error) {
    console.error("getZipDownloadOptions error:", error);
    return errorResponse(
      res,
      "Failed to fetch ZIP options. Please try again.",
      500
    );
  }
};

const downloadWholeSemesterZip = async (req, res) => {
  try {
    const { branch, branchCode, scheme, semester, examination } = req.body;

    if (!branch || !branchCode || !scheme || !semester || !examination) {
      return validationErrorResponse(res, {}, "All fields are required");
    }

    const results = await StudentResult.find({
      branch,
      branchCode,
      scheme,
      semester,
      examination,
    })
      .sort({ enrollmentNumber: 1 })
      .lean();

    if (!results.length) {
      return notFoundResponse(res, "No results found");
    }

    const branchSubject = await BranchSubject.findOne({
      branch,
      branchCode,
      scheme,
      semester,
      examination,
    }).lean();

    if (!branchSubject) {
      return notFoundResponse(res, "Branch subject config not found");
    }

    const safeExam = examination.replace(/\s+/g, "_");

    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${branchCode}_SEM_${semester}_${safeExam}.zip"`
    );

    const archive = archiver("zip", { zlib: { level: 6 } });
    archive.pipe(res);

    for (let i = 0; i < results.length; i += CONCURRENCY) {
      const batch = results.slice(i, i + CONCURRENCY);

      const pdfBatch = await Promise.all(
        batch.map(async (result) => {
          const subjects = mapSubjectsWithMaxMarks(
            result.subjects,
            branchSubject
          );

          const pdfData = {
            studentName: result.studentName,
            enrollmentNumber: result.enrollmentNumber,
            seatNumber: result.seatNumber,
            branch: result.branch,
            branchCode: result.branchCode,
            scheme: result.scheme,
            semester,
            examination,
            subjects,
            totals: result.totals,
            resultStatus: result.resultStatus,
            declaredOn: formatIndianDate(result.declaredOn),
          };

          const buffer = await generateMarksheetPDF(pdfData);

          return {
            buffer,
            fileName: `${result.enrollmentNumber}.pdf`,
          };
        })
      );

      pdfBatch.forEach(({ buffer, fileName }) => {
        if (Buffer.isBuffer(buffer)) {
          archive.append(buffer, { name: fileName });
        }
      });
    }

    await archive.finalize();
  } catch (error) {
    console.error("downloadWholeSemesterZip error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        status: false,
        message: "Failed to generate ZIP",
      });
    }
  }
};


export {
  uploadSemesterResult,
  getStudentResultAllSem,
  getPdfFromResultData,
  downloadStudentAllSemZip,
  getZipDownloadOptions,
  downloadWholeSemesterZip,
};
