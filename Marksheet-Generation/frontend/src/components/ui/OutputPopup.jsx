import { X } from "lucide-react";
const OutputPopup = ({ isOpen, type = "success", message, onClose }) => {
  if (!isOpen) return null;

  const isSuccess = type === "success";

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center px-3">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Popup */}
      <div className="relative bg-white w-full max-w-sm rounded-xl shadow-xl p-5 animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
        >
          <X size={18} />
        </button>

        <div className="text-center mb-3">
          <div
            className={`mx-auto w-12 h-12 flex items-center justify-center rounded-full text-xl ${
              isSuccess
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {isSuccess ? "✓" : "!"}
          </div>
        </div>

        <p
          className={`text-center font-medium ${
            isSuccess ? "text-green-700" : "text-red-700"
          }`}
        >
          {message}
        </p>

        <button
          onClick={onClose}
          className={`mt-4 w-full py-2 rounded-lg text-white text-sm font-semibold ${
            isSuccess
              ? "bg-green-600 hover:bg-green-700"
              : "bg-red-600 hover:bg-red-700"
          }`}
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default OutputPopup;
