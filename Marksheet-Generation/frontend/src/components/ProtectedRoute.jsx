import { Navigate } from "react-router-dom";
import { useAuth } from "../components/AuthProvider";
import Spinner from "./ui/Spinner";

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();

  // ⏳ wait until auth state is restored from localStorage
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isLoggedIn) {
    return <Navigate to="/result" replace />;
  }

  return children;
};

export default ProtectedRoute;
