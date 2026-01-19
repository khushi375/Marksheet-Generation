import React from "react";

function ResultWelcome() {
  return (
    <div className="sticky top-2 h-full px-4">
      <div
        className="
          h-full rounded-xl
          flex items-center justify-center
          shadow-md border border-blue-200
          bg-gradient-to-br from-blue-600 to-indigo-700
        "
      >
        <div className="text-center p-8">
          {/* Logo */}
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-white border border-white flex items-center justify-center shadow-lg overflow-hidden">
            <img
              src="/gtmc-logo.png"
              alt="GTMC Logo"
              className="w-14 h-14 object-contain"
            />
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">
            GTMC Result Portal
          </h1>

          <p className="text-base text-blue-100 mb-4">
            Gramin Technical & Management Campus
          </p>

          <p className="text-sm sm:text-base text-blue-50 max-w-sm mx-auto leading-relaxed">
            View and download your semester results quickly and securely.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResultWelcome;
