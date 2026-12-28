import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/context/AuthContext";

export default function PublicOnlyRoute() {
  const { isAuthenticated, loading, defaultAuthenticatedPath } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-lg tracking-widest text-secondary">
        SINCRONIZANDO_ACESSO...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={defaultAuthenticatedPath} replace />;
  }

  return <Outlet />;
}
