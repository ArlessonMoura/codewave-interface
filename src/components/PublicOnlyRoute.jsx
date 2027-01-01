import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/context/AuthContext";
import { useBootTransition } from "@/lib/bootTransition";

export default function PublicOnlyRoute() {
  const { isAuthenticated, loading, defaultAuthenticatedPath } = useAuth();
  const { phase } = useBootTransition();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-lg tracking-widest text-secondary">
        SINCRONIZANDO_ACESSO...
      </div>
    );
  }

  // Aguarda a animação fluida de saída do card de login (420–520ms) antes de trocar de rota
  if (isAuthenticated && phase !== "exiting-auth") {
    return <Navigate to={defaultAuthenticatedPath} replace />;
  }

  return <Outlet />;
}
