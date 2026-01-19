/**
 * Custom Confirm Dialog Component
 * Beautiful popup for confirmations
 */

import { X } from "lucide-react";
import Button from "./Button";
const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  details,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary",
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative z-50 w-full max-w-md bg-white rounded-xl shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-sm sm:text-base text-gray-700">{message}</p>

          {details && (
            <div className="bg-gray-50 border rounded-lg p-3 space-y-2 text-sm">
              {Object.entries(details).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <span className="font-medium text-gray-600">{k}</span>
                  <span className="text-gray-800 text-right">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-4 sm:p-5 border-t">
          <Button onClick={onClose} variant="outline" className="flex-1">
            {cancelText}
          </Button>
          <Button onClick={onConfirm} variant={variant} className="flex-1">
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
