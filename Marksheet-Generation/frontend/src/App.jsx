import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Layouts
import MainLayout from "./layouts/MainLayout";

// Pages
import ResultPage from "./pages/ResultPage";
import LoginPage from "./pages/LoginPage";

import UploadResult from "./pages/dashboard/UploadResultPage";
import ViewResult from "./pages/dashboard/ViewResultPage";
import DownloadZip from "./pages/dashboard/DownloadZipPage";
import AdminRegister from "./pages/RegisterPage";
import ManageAdmins from "./pages/dashboard/ManageAdminsPage";

import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";

const App = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/result" replace />} />

          {/* PUBLIC */}
          <Route element={<MainLayout />}>
            <Route path="/result" element={<ResultPage />} />
            <Route path="/result/:enrollmentNo" element={<ResultPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<UploadResult />} />
            <Route path="/dashboard/upload" element={<UploadResult />} />
            <Route path="/dashboard/result" element={<ViewResult />} />
            <Route
              path="/dashboard/result/:enrollmentNo"
              element={<ViewResult />}
            />
            <Route path="/dashboard/zip" element={<DownloadZip />} />
            <Route
              path="/dashboard/admin/register"
              element={<AdminRegister />}
            />
            <Route path="/dashboard/admin/manage" element={<ManageAdmins />} />
          </Route>

          {/* 404 */}
          <Route
            path="*"
            element={
              <div className="min-h-screen flex items-center justify-center">
                <h1 className="text-xl font-semibold">404 | Page Not Found</h1>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
