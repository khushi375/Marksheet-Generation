import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getStudentResultAllSemService,
  downloadMarksheetPdfService,
  downloadStudentAllSemZipService,
} from "../../utils/admin.service";
import MarksheetLayout from "../../components/marksheet/MarksheetLayout";
import SearchBox from "../../components/marksheet/SearchBox";
import Spinner from "../../components/ui/Spinner";
import Button from "../../components/ui/Button";

const AdminResultPage = () => {
  const { enrollmentNo: paramEnrollment } = useParams();
  const navigate = useNavigate();

  const [enrollmentNo, setEnrollmentNo] = useState(paramEnrollment || "");
  const [results, setResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "", pdfUrl: "" });

  const downloadBlob = (blob, fileName) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleDownloadAllSemZip = async () => {
    if (!enrollmentNo.trim()) return;

    try {
      setDownloadingZip(true);
      setMessage({ type: "", text: "" });
      const blob = await downloadStudentAllSemZipService(enrollmentNo);
      downloadBlob(blob.data, `${enrollmentNo}_ALL_SEM_MARKSHEETS.zip`);
      setMessage({
        type: "success",
        text: "ZIP downloaded successfully!",
        pdfUrl: "",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Failed to download ZIP",
        pdfUrl: "",
      });
    } finally {
      setDownloadingZip(false);
    }
  };

  const fetchResults = async (enroll) => {
    if (!enroll) return;

    try {
      setLoading(true);
      setMessage({ type: "", text: "" });
      setResults([]);
      const res = await getStudentResultAllSemService(enroll);

      if (res?.status && Array.isArray(res.data) && res.data.length > 0) {
        setResults(res.data);
        setSelectedIndex(0);
      } else {
        setMessage({ type: "error", text: "Result not found", pdfUrl: "" });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Failed to fetch results",
        pdfUrl: "",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramEnrollment) {
      setEnrollmentNo(paramEnrollment);
      fetchResults(paramEnrollment);
    }
  }, [paramEnrollment]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!enrollmentNo.trim()) {
      setMessage({
        type: "error",
        text: "Please enter enrollment number",
        pdfUrl: "",
      });
      return;
    }
    navigate(`/dashboard/result/${enrollmentNo.trim()}`);
  };

  const currentResult = results[selectedIndex];

  const handleDownloadMarksheet = async () => {
    if (!currentResult) return;

    try {
      setDownloading(true);
      setMessage({ type: "", text: "", pdfUrl: "" });
      const pdfBlob = await downloadMarksheetPdfService(
        enrollmentNo,
        currentResult
      );

      // Use blob directly for download
      const pdfUrl = window.URL.createObjectURL(pdfBlob.data);
      downloadBlob(
        pdfBlob.data,
        `${enrollmentNo}_${currentResult.semester}_marksheet.pdf`
      );

      setMessage({
        type: "success",
        text: "PDF downloaded successfully!",
        pdfUrl,
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Failed to download marksheet PDF",
        pdfUrl: "",
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="space-y-4 sm:space-y-4">
      {/* HEADER */}
      <div className="hidden xl:block ">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 sm:p-6 text-white shadow-lg">
          <h2 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
            📄 View Student Result
          </h2>
          <p className="text-blue-100 mt-1 text-sm sm:text-base">
            Search student and download marksheets
          </p>
        </div>
      </div>

      {/* SEARCH */}
      <div className=" mx-auto">
        <SearchBox
          enrollmentNo={enrollmentNo}
          setEnrollmentNo={setEnrollmentNo}
          onSearch={handleSearch}
          error={message.type === "error" ? message.text : ""}
          result={currentResult}
          paramEnrollment={paramEnrollment}
          onDownload={handleDownloadMarksheet}
          downloading={downloading}
        />
      </div>

      {/* MESSAGES */}
      {message.text && (
        <div
          className={`mx-auto rounded shadow py-2 px-4 flex justify-between items-center text-sm ${
            message.type === "success"
              ? "bg-green-50 border-l-4 border-green-500 text-green-700"
              : "bg-red-50 border-l-4 border-red-500 text-red-700"
          }`}
        >
          <span>{message.text}</span>
          <div className="flex items-center gap-3">
            {message.pdfUrl && (
              <a
                href={message.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-green-800"
              >
                Open
              </a>
            )}
            <button
              type="button"
              className="font-bold text-lg leading-none"
              onClick={() => setMessage({ type: "", text: "", pdfUrl: "" })}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="mx-auto flex flex-col items-center justify-center py-4">
          <Spinner size="lg" />
        </div>
      )}

      {/* FILTER + ZIP */}
      {results.length > 0 && (
        <div className=" mx-auto bg-white rounded shadow  p-4 py-5  sm:p-4 grid gap-3 sm:grid-cols-[1fr_auto] items-end">
          <div>
            <label className="block text-sm font-semibold mb-1">
              Examination / Semester
            </label>
            <select
              className="input w-full"
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
            >
              {results.map((r, idx) => (
                <option key={idx} value={idx}>
                  {r.examination} – {r.semester}
                </option>
              ))}
            </select>
          </div>
          <Button
            type="button"
            onClick={handleDownloadAllSemZip}
            loading={downloadingZip}
            disabled={downloadingZip}
            className="w-full sm:w-auto"
          >
            {downloadingZip ? "Downloading..." : "Download All as ZIP"}
          </Button>
        </div>
      )}

      {/* MARKSHEET */}
      {currentResult && (
          <MarksheetLayout result={currentResult} />
      )}
    </section>
  );
};

export default AdminResultPage;
