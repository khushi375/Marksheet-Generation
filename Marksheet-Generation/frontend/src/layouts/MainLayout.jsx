import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import MobileNav from "../components/ui/MobileNav";
import { useAuth } from "../components/AuthProvider";

const HEADER_HEIGHT = 64;
const FOOTER_HEIGHT = 50;
const SIDEBAR_WIDTH = "30vw"; // ✅ 2/5 of screen

const MainLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isDashboard = location.pathname.startsWith("/dashboard");
  const isSuperAdmin = user?.isSuperAdmin;

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <div className="h-screen bg-gray-100 overflow-hidden">
      {/* ================= HEADER ================= */}
      <Header onMenuClick={() => setMobileNavOpen(true)} />

      {/* ================= MOBILE SIDEBAR ================= */}
      {isDashboard && (
        <MobileNav
          isOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />
      )}

      {/* ================= DESKTOP SIDEBAR ================= */}
      {isDashboard && (
        <aside
          className="
            fixed left-0 hidden lg:flex z-400
            bg-white border-r border-t border-gray-200
            
            px-6 py-2 flex-col
            transition-all duration-500 ease-in-out
          "
          style={{
            top: HEADER_HEIGHT,
            bottom: FOOTER_HEIGHT,
            width: SIDEBAR_WIDTH,
          }}
        >
          <div className="mb-6 pb-2 border-b">
            <h2 className="text-xl font-bold text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Admin Dashboard
            </h2>
            <p className="text-xs text-gray-500 text-center mt-1">
              GTMC Nanded
            </p>
          </div>

          <nav className="flex-1 space-y-2">
            <button
              onClick={() => navigate("/dashboard/upload")}
              className={`side-btn ${
                isActive("/dashboard/upload")
                  ? "bg-blue-50 border-blue-500 text-blue-700"
                  : ""
              }`}
            >
              📤 Upload Result
            </button>

            <button
              onClick={() => navigate("/dashboard/result")}
              className={`side-btn ${
                isActive("/dashboard/result")
                  ? "bg-blue-50 border-blue-500 text-blue-700"
                  : ""
              }`}
            >
              👁️ View / Download
            </button>

            <button
              onClick={() => navigate("/dashboard/zip")}
              className={`side-btn ${
                isActive("/dashboard/zip")
                  ? "bg-blue-50 border-blue-500 text-blue-700"
                  : ""
              }`}
            >
              📦 Download ZIP
            </button>

            {isSuperAdmin && (
              <>
                <button
                  onClick={() => navigate("/dashboard/admin/register")}
                  className={`side-btn ${
                    isActive("/dashboard/admin/register")
                      ? "bg-blue-50 border-blue-500 text-blue-700"
                      : ""
                  }`}
                >
                  👤 Register Admin
                </button>
                <button
                  onClick={() => navigate("/dashboard/admin/manage")}
                  className={`side-btn ${
                    isActive("/dashboard/admin/manage")
                      ? "bg-blue-50 border-blue-500 text-blue-700"
                      : ""
                  }`}
                >
                  ⚙️ Manage Admins
                </button>
              </>
            )}
          </nav>
        </aside>
      )}

      {/* ================= MAIN CONTENT ================= */}

      {user ? (
        <main
          className="
    relative overflow-y-auto scrollbar-hide
    px-3 sm:px-4 lg:px-6
    py-3 sm:py-5 lg:py-6
    transition-all duration-500 ease-in-out

    /* 👇 Mobile vs Desktop spacing */
    ml-0 lg:ml-[30vw]
  "
          style={{
            marginTop: HEADER_HEIGHT,
            height: `calc(100vh - ${HEADER_HEIGHT}px - ${FOOTER_HEIGHT}px)`,
          }}
        >
          <Outlet />
        </main>
      ) : (
        <main
          className="
    relative overflow-y-auto scrollbar-hide
    px-3 sm:px-4 lg:px-6
    py-3 sm:py-5 lg:py-6
    transition-all duration-500 ease-in-out

  "
          style={{
            marginTop: HEADER_HEIGHT,
            height: `calc(100vh - ${HEADER_HEIGHT}px - ${FOOTER_HEIGHT}px)`,
          }}
        >
          <Outlet />
        </main>
      )}

      {/* ================= FOOTER ================= */}
      <footer
        className="
          fixed bottom-0 left-0 w-full z-30
          h-[50px]
          bg-gradient-to-r from-blue-600 to-indigo-700
          text-center text-xs text-white
          flex flex-col justify-center
          transition-all duration-500
        "
      >
        <div className="font-semibold">
          © {new Date().getFullYear()} Gramin Technical and Management System
        </div>
        <div className="text-blue-100">
          Vishnupuri, Nanded | Result Management Portal
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
