import { useNavigate, useLocation } from "react-router-dom";

const MobileNav = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) =>
    location.pathname === path ||
    location.pathname.startsWith(path + "/");

  const go = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      className={`
        fixed inset-0 z-50 lg:hidden
        transition-all duration-700 ease-in-out
        ${isOpen ? "visible opacity-100" : "invisible opacity-0"}
      `}
    >
      {/* BACKDROP */}
      <div
        onClick={onClose}
        className={`
          absolute inset-0
          bg-black/30 backdrop-blur-sm
          transition-opacity duration-700
          ${isOpen ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* SIDEBAR */}
      <aside
        className={`
          absolute left-0 top-0 h-full w-72 bg-white
          shadow-2xl
          transform transition-transform duration-700 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="p-6 border-b">
          <h2 className="text-lg font-bold text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Admin Dashboard
          </h2>
          <p className="text-xs text-center text-gray-500 mt-1">
            GTMC Nanded
          </p>
        </div>

        <nav className="p-4 space-y-2">
          <button
            onClick={() => go("/dashboard/upload")}
            className={`side-btn ${isActive("/dashboard/upload") ? "active" : ""}`}
          >
            📤 Upload Result
          </button>

          <button
            onClick={() => go("/dashboard/result")}
            className={`side-btn ${isActive("/dashboard/result") ? "active" : ""}`}
          >
            👁️ View / Download
          </button>

          <button
            onClick={() => go("/dashboard/zip")}
            className={`side-btn ${isActive("/dashboard/zip") ? "active" : ""}`}
          >
            📦 Download ZIP
          </button>

          <button
            onClick={() => go("/dashboard/admin/register")}
            className={`side-btn ${
              isActive("/dashboard/admin/register") ? "active" : ""
            }`}
          >
            👤 Register Admin
          </button>
        </nav>
      </aside>
    </div>
  );
};

export default MobileNav;
