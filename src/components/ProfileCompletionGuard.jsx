import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/context/AuthContext";

/**
 * Garante que estudantes preencham o perfil obrigatório pós-login (BR-019 / BR-020)
 * antes de acessar o catálogo ou qualquer aula. Adm Master nunca é bloqueado.
 */
export default function ProfileCompletionGuard() {
  const { isAdminMaster, profile } = useAuth();

  if (!isAdminMaster && profile && profile.profile_completed === false) {
    return <Navigate to="/completar-perfil" replace />;
  }

  return <Outlet />;
}
