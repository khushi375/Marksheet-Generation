import mongoose from "mongoose";

const branchSubjectSchema = new mongoose.Schema(
  {
    branch: { type: String, required: true, trim: true },
    branchCode: { type: String, required: true, trim: true },
    scheme: { type: String, required: true, trim: true },
    semester: { type: String, required: true },
    examination: { type: String, required: true, trim: true },

    subjects: [
      {
        subjectCode: { type: String, required: true, trim: true },
        subjectName: { type: String, required: true, trim: true },
        credits: { type: Number, required: true },

        maxMarks: {
          theory: {
            fa: { type: Number, default: 0 },
            sa: { type: Number, default: 0 },
            total: { type: Number, default: 0 },
          },
          practical: {
            fa: { type: Number, default: 0 },
            sa: { type: Number, default: 0 },
            total: { type: Number, default: 0 },
          },
          sla: {
            total: { type: Number, default: 0 },
          },
        },
      },
    ],
  },
  { timestamps: true }
);

/* ===============================
   INDEXES
================================ */
branchSubjectSchema.index(
  {
    branch: 1,
    branchCode: 1,
    scheme: 1,
    semester: 1,
    examination: 1,
  },
  { unique: true }
);

branchSubjectSchema.index({ branchCode: 1, scheme: 1 });

export default mongoose.model("BranchSubject", branchSubjectSchema);
