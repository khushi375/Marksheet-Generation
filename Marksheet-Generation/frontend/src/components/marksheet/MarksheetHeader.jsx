import React from "react";

function MarksheetHeader() {
  return (
    <div className="text-center mb-4 pb-3 border-b-2 border-blue-600">
      <div className="mb-2">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">
          GRAMIN TECHNICAL AND MANAGEMENT CAMPUS (AUTONOMOUS)
        </h1>
      </div>
      <div className="mb-2">
        <h2 className="text-base sm:text-lg font-semibold text-blue-700">
          STATEMENT OF MARKS
        </h2>
      </div>
      <div className="text-xs sm:text-sm text-gray-600 mt-1">
        <div className="font-semibold">Gramin Technical and Management System</div>
        <div>Vishnupuri, Nanded</div>
      </div>
    </div>
  );
}

export default MarksheetHeader;
