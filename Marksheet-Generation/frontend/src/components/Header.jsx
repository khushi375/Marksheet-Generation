import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../components/AuthProvider";
import { Menu } from "lucide-react";

const Header = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, logout, user } = useAuth();
  const isDashboard = location.pathname.startsWith("/dashboard");

  const handleAuthClick = () => {
    if (isLoggedIn) {
      logout();
      navigate("/result");
    } else {
      navigate("/login");
    }
  };

  return (
    <header
      className="
        fixed top-0 left-0 w-full z-50
        bg-gradient-to-r from-blue-600 to-indigo-700
        border-b border-indigo-800
        px-4 sm:px-6
        h-[64px]
        flex items-center
        transition-all duration-300
      "
    >
      {/* ================= LEFT ================= */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {/* Mobile menu */}
        {isLoggedIn && isDashboard && (
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-blue-800/20 transition"
            aria-label="Open menu"
          >
            <Menu size={22} className="text-white" />
          </button>
        )}

        {/* Logo */}
        <div className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center overflow-hidden shrink-0">
          <img
            src="/gtmc-logo.png"
            alt="GTMC Logo"
            className="w-7 h-7 object-contain"
          />
        </div>

        {/* Text */}
        <div className="leading-tight min-w-0">
          {/* Mobile */}
          <h1 className="lg:hidden font-bold truncate text-sm sm:text-base text-white">
            {isLoggedIn && isDashboard ? "GTMC" : "GTMC Result Portal"}
          </h1>

          {/* Desktop */}
          <h1 className="hidden lg:block font-bold text-base text-white">
            GTMC Result Portal
          </h1>

          {/* Subtitle */}
          {(!isLoggedIn || !isDashboard) && (
            <p className="hidden sm:block text-xs text-blue-200 truncate">
              Gramin Technical & Management System
            </p>
          )}
        </div>
      </div>

      {/* ================= RIGHT ================= */}
      <div className="flex items-center gap-3 shrink-0">
        {isLoggedIn && user && (
          <span className="hidden md:inline text-sm text-blue-100">
            Welcome, <b className="font-semibold text-white">{user.name}</b>
          </span>
        )}

        <button
          onClick={handleAuthClick}
          className={`px-4 sm:px-5 py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow hover:shadow-md active:scale-95 ${
            isLoggedIn
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-white text-blue-700 hover:bg-blue-100"
          }`}
        >
          {isLoggedIn ? "🚪 Logout" : "🔐 Login"}
        </button>
      </div>
    </header>
  );
};

export default Header;
