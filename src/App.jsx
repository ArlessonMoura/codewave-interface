import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import AccessStatusGuard from "@/components/AccessStatusGuard";
import { NeuralBootTransition } from "@/components/NeuralBootTransition";
import ProfileCompletionGuard from "@/components/ProfileCompletionGuard";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicOnlyRoute from "@/components/PublicOnlyRoute";
import RoleRoute from "@/components/RoleRoute";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/layouts/DashboardLayout";
import HomePage from "@/pages/HomePage";

// Fluxo público e páginas sob demanda (code-splitting P1 — reduz bundle inicial)
const AuthLayout = lazy(() => import("@/layouts/AuthLayout"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const InvitePage = lazy(() => import("@/pages/InvitePage"));
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/ForgotPasswordPage"));
const CompleteProfilePage = lazy(() => import("@/pages/CompleteProfilePage"));
const BlockedAccessPage = lazy(() => import("@/pages/BlockedAccessPage"));
const TrackDetailPage = lazy(() => import("@/pages/TrackDetailPage"));
const LessonPage = lazy(() => import("@/pages/LessonPage"));
const ExploreJourneysPage = lazy(() => import("@/pages/ExploreJourneysPage"));
const JourneyMapPage = lazy(() => import("@/pages/JourneyMapPage"));
const MeetQuestionsPage = lazy(() => import("@/pages/MeetQuestionsPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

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
const AdminQuestionsPage = lazy(
  () => import("@/pages/admin/AdminQuestionsPage")
);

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

function LazyFallback({ label = "CARREGANDO_MÓDULO..." }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background font-mono text-lg tracking-widest text-secondary">
      {label}
    </div>
  );
}

function App() {
  return (
    <>
      <NeuralBootTransition />
      <Suspense fallback={<LazyFallback />}>
        <Routes>
        <Route path="/" element={<RootRedirect />} />

        {/* Rotas Públicas (AuthLayout lazy) */}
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
                <Route path="/trilhas" element={<ExploreJourneysPage />} />
                <Route
                  path="/trilhas/:journeySlug"
                  element={<JourneyMapPage />}
                />
                <Route
                  path="/mapa"
                  element={<Navigate to="/trilhas" replace />}
                />
                <Route path="/duvidas" element={<MeetQuestionsPage />} />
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
                <Suspense
                  fallback={<LazyFallback label="CARREGANDO_PAINEL_ADM..." />}
                >
                  <AdminLayout />
                </Suspense>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="alunos" element={<AdminStudentsPage />} />
              <Route path="turmas" element={<AdminCohortsPage />} />
              <Route path="convites" element={<AdminInvitesPage />} />
              <Route path="studio" element={<AdminStudioPage />} />
              <Route path="duvidas" element={<AdminQuestionsPage />} />
              <Route path="perfil" element={<ProfilePage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
    </>
  );
}

export default App;
