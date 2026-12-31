import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/context/AuthContext";

/**
 * Aplica a regra de bloqueio de acesso (BR-021):
 * - Dia 11+ de atraso na mensalidade (blocked_overdue)
 * - Fim do prazo de +1 ano pós-conclusão (expired_post_grad)
 * - Bloqueio manual pelo Adm Master (blocked_manual)
 * Respeita automaticamente manual_access_override e nunca bloqueia Adm Master.
 */
export default function AccessStatusGuard() {
  const { isAdminMaster, accessState, multiAccess } = useAuth();
  const globallyBlocked =
    multiAccess !== undefined
      ? Boolean(multiAccess?.allBlocked)
      : Boolean(accessState?.isBlocked);

  if (!isAdminMaster && globallyBlocked) {
    return <Navigate to="/acesso-bloqueado" replace />;
  }

  return <Outlet />;
}
