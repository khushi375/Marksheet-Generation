/**
 * Progress Overlay Component
 * Enhanced progress with smooth animation & status
 */

import { X } from "lucide-react";
import ProgressBar from "./ProgressBar";

const ProgressOverlay = ({
  isOpen,
  progress = 0,
  label = "Processing",
  onCancel,
  showCancel = true,
}) => {
  if (!isOpen) return null;

  const progressLabel =
    progress < 30
      ? "Initializing…"
      : progress < 70
      ? "Uploading & processing…"
      : progress < 100
      ? "Finalizing…"
      : "Completed";

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />

      {/* Card */}
      <div className="relative z-50 w-full max-w-md bg-white rounded-xl shadow-2xl p-5 sm:p-6 animate-in fade-in zoom-in duration-200">
        {/* Cancel */}
        {showCancel && onCancel && (
          <button
            onClick={onCancel}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-lg hover:bg-gray-100 transition"
            aria-label="Cancel"
          >
            <X size={20} className="text-gray-500" />
          </button>
        )}

        {/* Content */}
        <div className="space-y-5">
          {/* Title */}
          <div className="text-center">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
              {label}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Please wait while we process your request
            </p>
          </div>

          {/* Progress */}
          <div className="space-y-3">
            <ProgressBar
              progress={progress}
              showPercentage={false}
              animated
            />

            {/* Status row */}
            <div className="flex justify-between text-xs sm:text-sm text-gray-600">
              <span>{progressLabel}</span>
              <span className="font-medium text-gray-800">
                {Math.round(progress)}%
              </span>
            </div>
          </div>

          {/* Subtle loader dots */}
          <div className="flex justify-center gap-1">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0ms]" />
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:150ms]" />
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:300ms]" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressOverlay;
