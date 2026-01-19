import mongoose from "mongoose";

/* ===============================
   SUBJECT SUBDOCUMENT
================================ */
const studentSubjectSchema = new mongoose.Schema(
  {
    subjectCode: { type: String, required: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    credits: { type: Number, default: 0 },

    theory: {
      fa: {
        marks: { type: Number, default: null },
        status: {
          type: String,
          enum: ["OK", "AB", "EX", "AA", "@", "#", "*"],
          default: "OK",
        },
      },
      sa: {
        marks: { type: Number, default: null },
        status: {
          type: String,
          enum: ["OK", "AB", "EX", "AA", "@", "#", "*"],
          default: "OK",
        },
      },
      total: { marks: { type: Number, default: null } },
    },

    practical: {
      fa: {
        marks: { type: Number, default: null },
        status: {
          type: String,
          enum: ["OK", "AB", "EX", "AA", "@", "#", "*"],
          default: "OK",
        },
      },
      sa: {
        marks: { type: Number, default: null },
        status: {
          type: String,
          enum: ["OK", "AB", "EX", "AA", "@", "#", "*"],
          default: "OK",
        },
      },
      total: { marks: { type: Number, default: null } },
    },

    sla: {
      total: { type: Number, default: null },
      status: {
        type: String,
        enum: ["OK", "AB", "EX", "AA", "@", "#", "*"],
        default: "OK",
      },
    },
  },
  { _id: false }
);

/* ===============================
   MAIN RESULT SCHEMA
================================ */
const studentResultSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    enrollmentNumber: {
      type: String,
      required: true,
      trim: true,
    },

    seatNumber: {
      type: String,
      default: null,
      trim: true,
    },

    branch: { type: String, required: true, trim: true },
    branchCode: { type: String, required: true, trim: true },
    scheme: { type: String, required: true, trim: true },
    semester: { type: String, required: true },
    examination: { type: String, required: true, trim: true },

    subjects: {
      type: [studentSubjectSchema],
      default: [],
    },

    totals: {
      maxMarks: { type: Number, required: true },
      obtainedMarks: { type: Number, required: true },
      obtainedCredits: { type: Number, required: true },
      percentage: { type: Number, required: true },
    },

    resultStatus: {
      type: String,
      enum: [
        "FIRST CLASS WITH DISTINCTION",
        "FIRST CLASS",
        "SECOND CLASS",
        "PASS CLASS",
        "FAIL",
        "NOT FOUND",
        "ATKT",
      ],
      required: true,
    },

    declaredOn: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/* ===============================
   INDEXES (CORRECT & SAFE)
================================ */

// 🔐 ONE RESULT PER STUDENT PER EXAM
studentResultSchema.index(
  {
    enrollmentNumber: 1,
    semester: 1,
    examination: 1,
  },
  { unique: true }
);

// Fast student lookup
studentResultSchema.index({ enrollmentNumber: 1, declaredOn: -1 });

// ZIP / aggregation
studentResultSchema.index({
  branch: 1,
  branchCode: 1,
  scheme: 1,
  semester: 1,
  examination: 1,
});

// Sorting
studentResultSchema.index({ declaredOn: -1 });

studentResultSchema.index(
  {
    enrollmentNumber: 1,
    semester: 1,
    examination: 1,
  },
  { unique: true }
);


export default mongoose.model("StudentResult", studentResultSchema);
