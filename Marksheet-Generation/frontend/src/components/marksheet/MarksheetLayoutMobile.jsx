/**
 * Mobile-Optimized Marksheet Layout
 * Card-based design for better mobile experience
 */

import React from "react";
import MarksheetHeaderMobile from "./MarksheetHeaderMobile";
import StudentInfoMobile from "./StudentInfoMobile";

const MarksheetLayoutMobile = ({ result }) => {
  const {
    subjects = [],
    totals = {},
    resultStatus = "",
    declaredOn = "",
  } = result || {};

  return (
    <div className="marksheet-mobile ">
      {/* Header */}
      <div className="mb-4 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-t-lg p-4 text-white">
        <MarksheetHeaderMobile />
      </div>

      {/* Student Info Card */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-md p-4 mb-4 border-2 border-blue-200">
        <div className="mb-3 pb-2 border-b border-blue-300">
          <h3 className="text-base font-bold text-blue-900">
            👤 Student Information
          </h3>
        </div>
        <StudentInfoMobile studentInfoData={result} />
      </div>

      {/* Subjects List - Card Based */}
      <div className="space-y-3 mb-4">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-3 mb-3">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>📚</span> Subject-Wise Marks Details
          </h3>
        </div>
        {subjects.map((subj, idx) => (
          <div
            key={idx}
            className="bg-white rounded-lg shadow-md p-4 border-2 border-gray-300"
          >
            {/* Subject Title */}
            <div className="font-bold text-white mb-3 pb-2 border-b-2 border-white/30 text-base bg-gradient-to-r from-blue-600 to-indigo-600 -mx-4 -mt-4 px-4 pt-4 pb-3 rounded-t-lg">
              {subj.title || `Subject ${idx + 1}`}
            </div>

            {/* Marks Grid */}
            <div className="space-y-3">
              {/* Theory Section */}
              <div className="bg-blue-100 rounded-lg p-3 border border-blue-300">
                <div className="font-bold text-blue-900 mb-2 text-sm">
                  THEORY
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <div className="text-blue-800 text-xs font-semibold">
                      FA-TH
                    </div>
                    <div className="font-bold text-blue-900 bg-blue-50 px-2 py-1 rounded">
                      {subj.theory.fa.obt} / {subj.theory.fa.max}
                    </div>
                  </div>
                  <div>
                    <div className="text-blue-800 text-xs font-semibold">
                      SA-TH
                    </div>
                    <div className="font-bold text-blue-900 bg-blue-50 px-2 py-1 rounded">
                      {subj.theory.sa.obt} / {subj.theory.sa.max}
                    </div>
                  </div>
                  <div>
                    <div className="text-blue-800 text-xs font-semibold">
                      TOTAL
                    </div>
                    <div className="font-bold text-blue-900 bg-blue-50 px-2 py-1 rounded">
                      {subj.theory.total.obt} / {subj.theory.total.max}
                    </div>
                  </div>
                </div>
              </div>

              {/* Practical Section */}
              <div className="bg-green-100 rounded-lg p-3 border border-green-300">
                <div className="font-bold text-green-900 mb-2 text-sm">
                  PRACTICAL
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <div className="text-green-800 text-xs font-semibold">
                      FA-PR
                    </div>
                    <div className="font-bold text-green-900 bg-green-50 px-2 py-1 rounded">
                      {subj.practical.fa.obt} / {subj.practical.fa.max}
                    </div>
                  </div>
                  <div>
                    <div className="text-green-800 text-xs font-semibold">
                      SA-PR
                    </div>
                    <div className="font-bold text-green-900 bg-green-50 px-2 py-1 rounded">
                      {subj.practical.sa.obt} / {subj.practical.sa.max}
                    </div>
                  </div>
                  <div>
                    <div className="text-green-800 text-xs font-semibold">
                      TOTAL
                    </div>
                    <div className="font-bold text-green-900 bg-green-50 px-2 py-1 rounded">
                      {subj.practical.total.obt} / {subj.practical.total.max}
                    </div>
                  </div>
                </div>
              </div>

              {/* SLA Section */}
              <div className="bg-purple-100 rounded-lg p-3 border border-purple-300">
                <div className="font-bold text-purple-900 mb-2 text-sm">
                  SLA
                </div>
                <div className="text-sm">
                  <div className="text-purple-800 text-xs font-semibold">
                    MARKS
                  </div>
                  <div className="font-bold text-purple-900 bg-purple-50 px-2 py-1 rounded">
                    {subj.sla.obt} / {subj.sla.max}
                  </div>
                </div>
              </div>

              {/* Credits */}
              <div className="flex justify-between items-center pt-3 border-t-2 border-gray-300 bg-gray-50 -mx-4 -mb-4 px-4 pb-3 rounded-b-lg">
                <span className="text-sm font-semibold text-gray-800">
                  Credits:
                </span>
                <span className="font-bold text-blue-700 text-base bg-blue-100 px-2 py-1 rounded">
                  {subj.credits}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Card - Color based on result status with better visibility */}
      {(() => {
        const statusLower = (resultStatus || "").toLowerCase();
        let bgColor = "bg-green-50 border-green-500";
        let textColor = "text-green-900";
        let accentColor = "text-green-700";
        let statusBg = "bg-green-100";
        let statusIcon = "✅";

        if (statusLower.includes("fail")) {
          bgColor = "bg-red-50 border-red-500";
          textColor = "text-red-900";
          accentColor = "text-red-700";
          statusBg = "bg-red-100";
          statusIcon = "❌";
        } else if (
          statusLower.includes("atkt") ||
          statusLower.includes("allowed to keep term")
        ) {
          bgColor = "bg-yellow-50 border-yellow-500";
          textColor = "text-yellow-900";
          accentColor = "text-yellow-700";
          statusBg = "bg-yellow-100";
          statusIcon = "⚠️";
        }

        return (
          <div className={`${bgColor} rounded-xl shadow-xl p-5 mb-4 border-2`}>
            <h3
              className={`font-bold text-xl mb-4 text-center flex items-center justify-center gap-2 ${textColor}`}
            >
              <span>{statusIcon}</span> Final Result Summary
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div
                className={`${statusBg} rounded-lg p-3 text-center border border-current border-opacity-20`}
              >
                <div className={`text-xs font-medium ${accentColor}`}>
                  Max Marks
                </div>
                <div className={`font-bold text-lg ${textColor}`}>
                  {totals.maxMarks}
                </div>
              </div>
              <div
                className={`${statusBg} rounded-lg p-3 text-center border border-current border-opacity-20`}
              >
                <div className={`text-xs font-medium ${accentColor}`}>
                  Obtained
                </div>
                <div className={`font-bold text-lg ${textColor}`}>
                  {totals.obtainedMarks}
                </div>
              </div>
              <div
                className={`${statusBg} rounded-lg p-3 text-center border border-current border-opacity-20`}
              >
                <div className={`text-xs font-medium ${accentColor}`}>
                  Percentage
                </div>
                <div className={`font-bold text-lg ${textColor}`}>
                  {totals.percentage}%
                </div>
              </div>
              <div
                className={`${statusBg} rounded-lg p-3 text-center border border-current border-opacity-20`}
              >
                <div className={`text-xs font-medium ${accentColor}`}>
                  Credits
                </div>
                <div className={`font-bold text-lg ${textColor}`}>
                  {totals.obtainedCredits}
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-current border-opacity-20 text-center">
              <div
                className={`font-bold text-lg ${statusBg} rounded-lg py-2 px-4 inline-block ${textColor}`}
              >
                {resultStatus}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Footer Info */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4  border-2 border-gray-300 text-xs text-gray-700">
        <div className="mb-3 pb-2 border-b border-gray-300">
          <strong className="text-gray-800">📅 Result Declaration Date:</strong>
          <div className="font-semibold text-gray-900 mt-1">{declaredOn}</div>
        </div>
        <div className="text-center italic text-gray-600 bg-white rounded p-2 border border-gray-200 mb-3">
          This marksheet is downloaded from the official result portal
        </div>
        <div className="pt-3 border-t border-gray-300 text-center text-xs text-gray-500">
          <div className="font-semibold">
            Gramin Technical and Management System
          </div>
          <div>Vishnupuri, Nanded</div>
        </div>
      </div>
    </div>
  );
};

export default MarksheetLayoutMobile;
