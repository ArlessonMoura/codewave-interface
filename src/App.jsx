import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import AccessStatusGuard from "@/components/AccessStatusGuard";
import ProfileCompletionGuard from "@/components/ProfileCompletionGuard";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicOnlyRoute from "@/components/PublicOnlyRoute";
import RoleRoute from "@/components/RoleRoute";
import { useAuth } from "@/context/AuthContext";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import BlockedAccessPage from "@/pages/BlockedAccessPage";
import CompleteProfilePage from "@/pages/CompleteProfilePage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import HomePage from "@/pages/HomePage";
import InvitePage from "@/pages/InvitePage";
import LessonPage from "@/pages/LessonPage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import ProfilePage from "@/pages/ProfilePage";
import RegisterPage from "@/pages/RegisterPage";
import TrackDetailPage from "@/pages/TrackDetailPage";

// Caminho 2 (Adm Master + Studio) obrigatoriamente lazy-loaded (ADR-008 / RNF-014)
const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));
const AdminDashboardPage = lazy(
  () => import("@/pages/admin/AdminDashboardPage")
);
const AdminStudentsPage = lazy(
  () => import("@/pages/admin/AdminStudentsPage")
);
const AdminCohortsPage = lazy(() => import("@/pages/admin/AdminCohortsPage"));
const AdminInvitesPage = lazy(() => import("@/pages/admin/AdminInvitesPage"));
const AdminStudioPage = lazy(() => import("@/pages/admin/AdminStudioPage"));

function RootRedirect() {
  const { isAuthenticated, loading, defaultAuthenticatedPath } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-lg tracking-widest text-secondary">
        SINCRONIZANDO_ACESSO...
      </div>
    );
  }

  return (
    <Navigate
      to={isAuthenticated ? defaultAuthenticatedPath : "/login"}
      replace
    />
  );
}

function LazyFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background font-mono text-lg tracking-widest text-secondary">
      CARREGANDO_PAINEL_ADM...
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Rotas Públicas (AuthLayout) */}
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/convite" element={<InvitePage />} />
          <Route path="/cadastro" element={<RegisterPage />} />
          <Route path="/recuperar-chave" element={<ForgotPasswordPage />} />
        </Route>
      </Route>

      {/* Rotas Autenticadas */}
      <Route element={<ProtectedRoute />}>
        {/* Onboarding Obrigatório & Tela de Acesso Bloqueado */}
        <Route path="/completar-perfil" element={<CompleteProfilePage />} />
        <Route path="/acesso-bloqueado" element={<BlockedAccessPage />} />

        {/* Caminho 1 — Estudante (e Adm Master em modo "Ver como Estudante") */}
        <Route element={<ProfileCompletionGuard />}>
          <Route element={<AccessStatusGuard />}>
            <Route element={<DashboardLayout />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/trilha/:slug" element={<TrackDetailPage />} />
              <Route
                path="/trilha/:slug/aula/:lessonSlug"
                element={<LessonPage />}
              />
              <Route path="/perfil" element={<ProfilePage />} />
            </Route>
          </Route>
        </Route>

        {/* Caminho 2 — Adm Master (100% Lazy-loaded, bloqueado para estudantes) */}
        <Route element={<RoleRoute allowedRoles={["admin_master"]} />}>
          <Route
            path="/admin"
            element={
              <Suspense fallback={<LazyFallback />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="alunos" element={<AdminStudentsPage />} />
            <Route path="turmas" element={<AdminCohortsPage />} />
            <Route path="convites" element={<AdminInvitesPage />} />
            <Route path="studio" element={<AdminStudioPage />} />
            <Route path="perfil" element={<ProfilePage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
