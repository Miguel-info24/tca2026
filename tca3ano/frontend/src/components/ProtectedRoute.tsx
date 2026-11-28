import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-900 shadow-sm">
            <div className="h-7 w-7 animate-spin rounded-full border-4 border-gray-600 border-t-white" />
          </div>

          <h1 className="mt-5 text-xl font-bold tracking-tight">
            Calisthenics
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Carregando...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;