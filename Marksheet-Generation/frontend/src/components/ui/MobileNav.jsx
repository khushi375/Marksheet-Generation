/**
 * Mobile Navigation Component
 * Hamburger menu for mobile devices
 */

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthProvider";

const MobileNav = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isSuperAdmin = user?.isSuperAdmin || false;

  const navItems = [
    { path: "/dashboard/upload", label: "Upload Result", icon: "📤" },
    { path: "/dashboard/result", label: "View / Download", icon: "👁️" },
    { path: "/dashboard/zip", label: "Download ZIP", icon: "📦" },
    { path: "/dashboard/admin/register", label: "Register Admin", icon: "👤" },
    ...(isSuperAdmin
      ? [
          {
            path: "/dashboard/admin/manage",
            label: "Manage Admins",
            icon: "⚙️",
          },
        ]
      : []),
  ];

  const handleNavigate = (path) => {
    navigate(path);
    onClose();
  };

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-opacity-30 z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 bg-white shadow-2xl z-50 lg:hidden transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-bold text-gray-800">Admin Dashboard</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition"
              aria-label="Close menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 overflow-y-auto py-4">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`w-full text-left px-6 py-3 flex items-center gap-3 transition-colors ${
                  isActive(item.path)
                    ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600 font-semibold"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t bg-gray-50 text-xs text-gray-600 text-center">
            <div className="font-semibold text-gray-800">
              Gramin Technical & Management System
            </div>
            <div className="text-gray-500 mt-1">Vishnupuri, Nanded</div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default MobileNav;
