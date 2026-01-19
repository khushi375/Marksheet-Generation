import React, { useState } from "react";
import { uploadSemesterResultService } from "../../utils/admin.service";
import Button from "../../components/ui/Button";

const semesters = ["FIRST", "SECOND", "THIRD", "FOURTH", "FIFTH", "SIXTH"];
const seasons = ["SUMMER", "WINTER"];

function UploadResultPage() {
  const [loading, setLoading] = useState(false);
  const [season, setSeason] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");
  const [popupData, setPopupData] = useState(null);
  const [fileName, setFileName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPopupData(null);

    if (!season || !year) {
      setError("Please enter examination season and year");
      return;
    }

    if (!/^\d{4}$/.test(year)) {
      setError("Year must be 4 digits (e.g. 2025)");
      return;
    }

    const formData = new FormData(e.target);
    const examination = `${season} ${year}`;

    formData.delete("examSeason");
    formData.delete("examYear");
    formData.append("examination", examination);

    try {
      setLoading(true);
      const res = await uploadSemesterResultService(formData);

      if (res?.status) {
        setPopupData(res.data);
        e.target.reset();
        setSeason("");
        setYear("");
        setFileName("");
      } else {
        setError(res?.message || "Upload failed");
      }
    } catch (err) {
      setError(err?.message || "Something went wrong while uploading");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative  w-full px-2 sm:px-2 lg:px-0">
      {/* ================= HEADER ================= */}
      <div className="mx-auto mb-4 sm:mb-6 lg:mb-4">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 sm:p-6 text-white shadow-lg">
          <h2 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
            📤 Upload Semester Result
          </h2>
          <p className="text-blue-100 mt-1 text-sm sm:text-base">
            Upload Result Excel file for any semester
          </p>
        </div>
      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className=" mx-auto  bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded shadow text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* ================= FORM ================= */}
      <form
        onSubmit={handleSubmit}
        className="bg-white mt-4  mx-auto rounded-xl shadow-lg border p-4 sm:p-6 grid gap-4 sm:gap-5"
      >
        {/* Season */}
        <div>
          <label className="font-semibold text-sm mb-1 block">
            Examination Season *
          </label>
          <select
            name="examSeason"
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="input w-full"
            required
          >
            <option value="">Select Season</option>
            {seasons.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Year */}
        <div>
          <label className="font-semibold text-sm mb-1 block">
            Examination Year *
          </label>
          <input
            type="text"
            name="examYear"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="e.g. 2025"
            className="input w-full"
            required
          />
        </div>

        {/* Semester */}
        <div>
          <label className="font-semibold text-sm mb-1 block">Semester *</label>
          <select name="semester" className="input w-full" required>
            <option value="">Select Semester</option>
            {semesters.map((s) => (
              <option key={s} value={s}>
                {s} Semester
              </option>
            ))}
          </select>
        </div>

        {/* ================= FILE UPLOAD (DOTTED) ================= */}
        <div>
          <label className="font-semibold text-sm mb-2 block">
            Result Excel File *
          </label>

          <label className="relative flex flex-col items-center justify-center w-full min-h-[120px] border-2 border-dashed border-blue-400 rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 transition">
            <input
              type="file"
              name="file"
              accept=".xls,.xlsx"
              required
              className="hidden"
              onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
            />

            <div className="text-center px-4">
              <p className="text-3xl">📄</p>
              <p className="text-sm font-semibold text-blue-700 mt-1">
                Click to upload Excel file
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Only .xls or .xlsx files
              </p>

              {fileName && (
                <p className="mt-2 text-xs font-medium text-green-700 break-all">
                  ✅ {fileName}
                </p>
              )}
            </div>
          </label>
        </div>

        <Button
          type="submit"
          disabled={loading}
          loading={loading}
          size="lg"
          className="w-full"
        >
          {loading ? "Uploading..." : "Upload Result"}
        </Button>
      </form>

      {/* ================= POPUP ================= */}
      {popupData && (
        <div className="absolute inset-0 z-30 bg-black/40 flex items-end sm:items-center justify-center p-2 sm:p-6">
          <div className="bg-white w-full max-w-3xl h-full sm:h-auto max-h-full sm:max-h-[90%] rounded-xl shadow-xl overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center px-4 sm:px-5 py-3 border-b bg-green-50">
              <h3 className="font-bold text-green-700 text-base sm:text-lg">
                ✅ Upload Successful
              </h3>
              <button
                onClick={() => setPopupData(null)}
                className="text-xl text-gray-600 hover:text-gray-800"
              >
                ✖
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto overscroll-contain">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-blue-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Branches</p>
                  <p className="text-lg sm:text-xl font-bold">
                    {popupData.summary.branches}
                  </p>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Inserted Results</p>
                  <p className="text-lg sm:text-xl font-bold">
                    {popupData.summary.studentsInserted}
                  </p>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Duplicate Results</p>
                  <p className="text-lg sm:text-xl font-bold">
                    {popupData.summary.duplicateResults}
                  </p>
                </div>
                <div className="bg-red-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Invalid</p>
                  <p className="text-lg sm:text-xl font-bold">
                    {popupData.summary.invalidRows}
                  </p>
                </div>
              </div>

              {popupData.invalidRows?.length > 0 && (
                <div>
                  <h4 className="font-semibold  text-red-600 mb-2 text-sm sm:text-base">
                    ❌ Invalid Rows
                  </h4>
                  <div className="border  rounded max-h-56 overflow-x-auto overflow-y-auto">
                    <table className="!mt-0 min-w-[520px] h-full w-full text-sm">
                      <thead className="bg-gray-100 sticky top-0">
                        <tr>
                          <th className="border px-2 py-1">Row</th>
                          <th className="border px-2 py-1">Enrollment</th>
                          <th className="border px-2 py-1">Reason</th>
                        </tr>
                      </thead>
                      <tbody>
                        {popupData.invalidRows.map((row, i) => (
                          <tr key={i} className="hover:bg-red-50">
                            <td className="border px-2 py-1 text-center">
                              {row.rowNumber}
                            </td>
                            <td className="border px-2 py-1">
                              {row.enrollmentNumber}
                            </td>
                            <td className="border px-2 py-1">{row.reason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-5 py-3 border-t bg-gray-50"></div>
          </div>
        </div>
      )}
    </section>
  );
}

export default UploadResultPage;
