import PropTypes from "prop-types";
import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/context/AuthContext";

export default function RoleRoute({ allowedRoles, redirectTo = "/home" }) {
  const { role, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-lg tracking-widest text-secondary">
        VERIFICANDO_PERMISSÃO...
      </div>
    );
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}

RoleRoute.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string).isRequired,
  redirectTo: PropTypes.string,
};
