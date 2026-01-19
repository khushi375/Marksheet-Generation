import { useEffect, useState } from "react";
import {
  getZipDownloadOptionsService,
  downloadResultZipService,
} from "../../utils/admin.service";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import ProgressOverlay from "../../components/ui/ProgressOverlay";
import Spinner from "../../components/ui/Spinner";

function DownloadZipPage() {
  const [options, setOptions] = useState([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [progressInterval, setProgressInterval] = useState(null);

  /* ========================== FETCH OPTIONS ========================== */
  const fetchOptions = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getZipDownloadOptionsService();

      if (res?.status && Array.isArray(res.data) && res.data.length > 0) {
        setOptions(res.data);
        setSelectedKey(res.data[0].key);
      } else {
        setError("No ZIP data found");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load ZIP options");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOptions();
  }, []);

  const currentSelection = options.find((o) => o.key === selectedKey);

  /* ========================== DOWNLOAD HELPERS ========================== */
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

  const handleDownload = () => {
    if (!currentSelection || currentSelection.resultCount === 0) return;
    setShowConfirm(true);
  };

  const confirmDownload = async () => {
    setShowConfirm(false);

    try {
      setDownloading(true);
      setDownloadProgress(0);
      setError("");

      const interval = setInterval(() => {
        setDownloadProgress((prev) => (prev >= 90 ? prev : prev + 10));
      }, 4000);
      setProgressInterval(interval);

      const zipBlob = await downloadResultZipService({
        branch: currentSelection.branch,
        branchCode: currentSelection.branchCode,
        scheme: currentSelection.scheme,
        semester: currentSelection.semester,
        examination: currentSelection.examination,
      });

      clearInterval(interval);
      setProgressInterval(null);
      setDownloadProgress(100);

      const fileName = `${currentSelection.branchCode}_SEM_${
        currentSelection.semester
      }_${currentSelection.examination.replace(/\s+/g, "_")}.zip`;

      downloadBlob(zipBlob.data, fileName);

      setTimeout(() => {
        setDownloadProgress(0);
        setDownloading(false);
      }, 1000);
    } catch (err) {
      console.error(err);
      if (progressInterval) {
        clearInterval(progressInterval);
        setProgressInterval(null);
      }
      setError(err.message || "ZIP download failed. Please try again.");
      setDownloadProgress(0);
      setDownloading(false);
      setTimeout(() => setError(""), 5000);
    }
  };

  const cancelDownload = () => {
    if (progressInterval) {
      clearInterval(progressInterval);
      setProgressInterval(null);
    }
    setDownloadProgress(0);
    setDownloading(false);
  };

  /* ========================== UI ========================== */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Spinner />
        <p className="mt-4 text-gray-600 font-medium">Loading ZIP options…</p>
      </div>
    );
  }

  return (
    <section className="relative  w-full px-2 sm:px-2 lg:px-0">
      {/* Header */}
      <div className="mx-auto mb-4 sm:mb-6 lg:mb-4">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 sm:p-6 text-white shadow-lg">
          <h2 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
            📦 Download Result ZIP Files
          </h2>
          <p className="text-blue-100 mt-1 text-sm sm:text-base">
            Download all marksheets for a semester as a ZIP archive
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-2 rounded text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Selection Card */}
      <div className="bg-white mt-4  mx-auto rounded-xl shadow-lg border p-4 sm:p-6 grid gap-4 sm:gap-5">
        <div>
          <label className="font-semibold text-sm mb-1 block">
            📋 Select Result Set *
          </label>
          <select
            className="input w-full mt-2"
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
          >
            {options.map((o) => (
              <option key={o.key} value={o.key}>
                {o.branchCode} | {o.scheme} | {o.examination} | SEM {o.semester}{" "}
                ({o.resultCount})
              </option>
            ))}
          </select>
        </div>

        {/* Preview */}
        {currentSelection && (
          <div className="border rounded-lg p-4 bg-gray-50 border-gray-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="bg-white p-3 rounded border border-gray-200">
                <span className="font-semibold text-gray-700 block mb-1">
                  Branch
                </span>
                <span className="font-medium text-gray-800">
                  {currentSelection.branch}
                </span>
              </div>
              <div className="bg-white p-3 rounded border border-gray-200">
                <span className="font-semibold text-gray-700 block mb-1">
                  Branch Code
                </span>
                <span className="font-medium text-gray-800">
                  {currentSelection.branchCode}
                </span>
              </div>
              <div className="bg-white p-3 rounded border border-gray-200">
                <span className="font-semibold text-gray-700 block mb-1">
                  Scheme
                </span>
                <span className="font-medium text-gray-800">
                  {currentSelection.scheme}
                </span>
              </div>
              <div className="bg-white p-3 rounded border border-gray-200">
                <span className="font-semibold text-gray-700 block mb-1">
                  Semester
                </span>
                <span className="font-medium text-gray-800">
                  {currentSelection.semester}
                </span>
              </div>
              <div className="bg-white p-3 rounded border border-gray-200 sm:col-span-2">
                <span className="font-semibold text-gray-700 block mb-1">
                  Examination
                </span>
                <span className="font-medium text-gray-800">
                  {currentSelection.examination}
                </span>
              </div>
              <div className="bg-green-50 border border-green-200 p-3 rounded sm:col-span-2 text-center">
                <span className="font-bold text-green-800 block mb-1">
                  Total PDFs in ZIP
                </span>
                <span className="font-bold text-lg text-green-900">
                  {currentSelection.resultCount}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Download Button */}
        <Button
          onClick={handleDownload}
          disabled={downloading || currentSelection?.resultCount === 0}
          loading={downloading}
          size="lg"
          className="w-full"
        >
          {downloading
            ? "Generating ZIP…"
            : `Download ZIP (${currentSelection?.resultCount || 0} PDFs)`}
        </Button>
      </div>

      {showConfirm && (
        <div className="absolute inset-0 flex items-end sm:items-center justify-center p-2 sm:p-6">
          {/* Confirm Dialog */}
          <ConfirmDialog
            isOpen={showConfirm}
            onClose={() => setShowConfirm(false)}
            onConfirm={confirmDownload}
            title="Confirm ZIP Download"
            message="Are you sure you want to download this ZIP file?"
            details={
              currentSelection
                ? {
                    Branch: currentSelection.branch,
                    "Branch Code": currentSelection.branchCode,
                    Scheme: currentSelection.scheme,
                    Semester: currentSelection.semester,
                    Examination: currentSelection.examination,
                    "Total PDFs": `${currentSelection.resultCount} marksheets`,
                  }
                : null
            }
            confirmText="Download"
            cancelText="Cancel"
            variant="primary"
          />
        </div>
      )}

      {downloading && (
        <div className="absolute inset-0 flex items-end sm:items-center justify-center p-2 sm:p-6">
          {/* Confirm Dialog */}
          {/* Progress Overlay */}
          <ProgressOverlay
            isOpen={downloading}
            progress={downloadProgress}
            label="Generating ZIP File"
            onCancel={cancelDownload}
            showCancel={true}
          />
        </div>
      )}
    </section>
  );
}

export default DownloadZipPage;
