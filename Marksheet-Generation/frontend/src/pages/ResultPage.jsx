import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MarksheetLayout from "../components/marksheet/MarksheetLayout";
import SearchBox from "../components/marksheet/SearchBox";
import Spinner from "../components/ui/Spinner";
import { useKeyboardShortcuts } from "../utils/keyboardShortcuts";
import {
  getStudentResultService,
  downloadMarksheetPdfService,
} from "../utils/user.service";
import ResultWelcome from "../components/ResultWelcome";

const ResultPage = () => {
  const { enrollmentNo: paramEnrollment } = useParams();
  const navigate = useNavigate();

  const [enrollmentNo, setEnrollmentNo] = useState(paramEnrollment || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  /* ================= KEYBOARD SHORTCUT ================= */
  const handleKeyDown = useKeyboardShortcuts({
    "ctrl+k": () => {
      const input = document.querySelector('input[type="text"]');
      if (input) input.focus();
    },
  });

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  /* ================= FETCH RESULT ================= */
  const fetchResult = async (enroll) => {
    if (!enroll) return;

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const res = await getStudentResultService(enroll);
      if (res?.status && res?.data) {
        setResult(res.data);
      } else {
        setError("Result not found");
      }
    } catch (err) {
      setError(err.message || "Unable to fetch result");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramEnrollment) {
      setEnrollmentNo(paramEnrollment);
      fetchResult(paramEnrollment);
    }
  }, [paramEnrollment]);

  /* ================= SEARCH ================= */
  const handleSearch = (e) => {
    e.preventDefault();
    if (!enrollmentNo.trim()) {
      setError("Please enter enrollment number");
      return;
    }
    navigate(`/result/${enrollmentNo.trim()}`);
  };

  /* ================= DOWNLOAD ================= */
  const handleDownloadMarksheet = async () => {
    if (!result) return;

    try {
      setDownloading(true);
      const pdfBlob = await downloadMarksheetPdfService(enrollmentNo, result);

      const url = window.URL.createObjectURL(pdfBlob.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${enrollmentNo}_marksheet.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setError(error.message || "Failed to download marksheet PDF");
      setTimeout(() => setError(""), 5000);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className=" h-full bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className=" mx-auto h-full ">
        {/* 🔹 DESKTOP GRID */}
        <div className="h-full lg:grid lg:grid-cols-4 lg:gap-x-6">
          {/* ================= LEFT: WELCOME (1/3) ================= */}
          <div className="hidden lg:block lg:col-span-1 h-80%">
            <ResultWelcome />
          </div>

          {/* ================= RIGHT: SEARCH + MARKSHEET (2/3) ================= */}
          <div className="lg:col-span-3 h-full overflow-y-auto scrollbar-hide scroll-smooth pb-4">
            {/* SEARCH BOX */}
            <div className="bg-white rounded-xl shadow-lg p-5 sm:p-6">
              <SearchBox
                enrollmentNo={enrollmentNo}
                setEnrollmentNo={setEnrollmentNo}
                onSearch={handleSearch}
                error={error}
                result={result}
                paramEnrollment={paramEnrollment}
                onDownload={handleDownloadMarksheet}
                downloading={downloading}
              />
            </div>

            {/* RESULT SECTION */}
            <div className="mt-4 sm:mt-6">
              {loading && (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg shadow-md">
                  <Spinner size="lg" />
                  <p className="mt-4 text-gray-700 font-semibold text-lg">
                    Loading your result...
                  </p>
                </div>
              )}

              {!loading && error && (
                <div className="bg-white rounded-lg shadow-md p-6 max-w-xl mx-auto">
                  <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-md">
                    <p className="font-bold text-lg">Unable to Fetch Result</p>
                    <p className="text-sm mt-1">{error}</p>
                  </div>
                </div>
              )}

              {!loading && !error && result && (
                <div className="bg-white rounded-lg shadow-xl p-2 overflow-hidden">
                  <MarksheetLayout result={result} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
