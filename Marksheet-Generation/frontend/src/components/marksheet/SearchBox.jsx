import React from "react";
import Button from "../ui/Button";

const SearchBox = ({
  enrollmentNo,
  setEnrollmentNo,
  onSearch,
  error,
  onDownload,
  result,
  paramEnrollment,
  downloading = false,
}) => {
  // Determine valid enrollment number
  const validEnrollment =
    (result?.enrollmentNumber && enrollmentNo.trim()) || paramEnrollment || "";

  return (
    <div className="w-full max-w-2xl lg:max-w-full mx-auto">
      {/* Header Section - Hidden on desktop */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-t-lg p-4 sm:p-5 text-white shadow-lg lg:hidden">
        <h2 className="text-xl sm:text-2xl font-bold mb-1">📊 View Your Result</h2>
        <p className="text-sm sm:text-base text-blue-100">
          Enter your enrollment number to view and download your marksheet
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-white p-4 sm:p-6 lg:p-5 rounded-lg lg:rounded-lg shadow-md lg:shadow-sm border-t-0 lg:border-2 lg:border-gray-200">
        <form onSubmit={onSearch} className="flex flex-col gap-3">
          {/* Desktop: Horizontal layout */}
          <div className="flex flex-col lg:flex-row lg:items-end gap-3 lg:gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 lg:mb-2">
                Enrollment Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., 25IF001, 25CO123"
                value={enrollmentNo}
                onChange={(e) => setEnrollmentNo(e.target.value.toUpperCase())}
                className="w-full border-2 border-gray-300 px-4 py-3 lg:py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base transition-all"
                disabled={downloading}
                autoCapitalize="characters"
              />
              <p className="text-xs text-gray-500 mt-1 lg:hidden">
                Enter your 6-digit enrollment number as mentioned on your admit card
              </p>
            </div>
            <div className="flex items-end lg:items-center">
              <Button
                type="submit"
                disabled={downloading || !enrollmentNo.trim()}
                variant="primary"
                size="lg"
                className="w-full lg:w-auto lg:min-w-[140px] lg:h-11"
              >
                🔍 Search Result
              </Button>
            </div>
          </div>
          
          {validEnrollment && result && (
            <div className="mt-2 pt-3 border-t border-gray-200">
              <Button
                type="button"
                onClick={onDownload}
                disabled={downloading}
                loading={downloading}
                variant="outline"
                size="md"
                className="w-full"
              >
                📥 Download Marksheet PDF
              </Button>
            </div>
          )}
        </form>

        {error && (
          <div className="mt-4 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-md">
            <div className="flex items-start">
              <span className="text-red-500 mr-2">⚠️</span>
              <div>
                <p className="font-semibold">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBox;
