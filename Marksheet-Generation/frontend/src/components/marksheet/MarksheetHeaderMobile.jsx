import React from "react";

function MarksheetHeaderMobile() {
  return (
    <div className="text-center mb-4 pb-3 border-b-2 border-blue-300 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-md px-1 py-4">
      {/* Institute / Authority */}
      <div className="mb-2">
        <h1 className="text-lg sm:text-xl font-bold text-white leading-tight tracking-wide">
          GRAMIN TECHNICAL AND MANAGEMENT CAMPUS
        </h1>
      </div>

      {/* Autonomous Status */}
      <div className="mb-1">
        <h2 className="text-sm sm:text-base font-semibold text-blue-100">
          (An Autonomous Institute)
        </h2>
      </div>

      {/* Location / Authority Note */}
      <div className="text-xs sm:text-sm text-blue-200 mt-1">
        <div>Vishnupuri, Nanded</div>
      </div>

      {/* Document Title */}
      <div className="mt-3">
        <h2 className="text-base sm:text-lg font-semibold text-blue-50 tracking-wide">
          STATEMENT OF MARKS
        </h2>
      </div>
    </div>
  );
}

export default MarksheetHeaderMobile;
