import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // If tokens exist in localStorage but context hasn't updated yet, treat as authenticated immediately.
  const hasStoredTokens = Boolean(
    typeof window !== 'undefined' &&
    localStorage.getItem('auth_access_token') &&
    localStorage.getItem('auth_refresh_token')
  );

  if (!isAuthenticated && !hasStoredTokens) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
