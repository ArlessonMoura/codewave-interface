import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import PropTypes from "prop-types";
import { isSupabaseConfigured } from "@/lib/supabase";
import { authService } from "@/services/authService";
import {
  evaluateAccessState,
  profileService,
} from "@/services/profileService";

const AuthContext = createContext(null);
const DEV_PREVIEW_STORAGE_KEY = "codewave_dev_preview_role";

function readDevPreviewRole() {
  if (!import.meta.env.DEV) return null;
  try {
    const raw = window.sessionStorage.getItem(DEV_PREVIEW_STORAGE_KEY);
    if (raw === "student" || raw === "admin_master") return raw;
    return null;
  } catch {
    return null;
  }
}

function buildDevPreviewBundle(devRole) {
  if (!import.meta.env.DEV || !devRole) return null;

  if (devRole === "admin_master") {
    return {
      session: {
        user: {
          id: "dev-preview-admin",
          email: "adm.master@trilhaneon.local",
        },
        isDevPreview: true,
      },
      profile: {
        id: "dev-preview-admin",
        email: "adm.master@trilhaneon.local",
        role: "admin_master",
        full_name: "Adm Master [DEV]",
        profile_completed: true,
        is_minor: false,
      },
      enrollment: null,
    };
  }

  return {
    session: {
      user: {
        id: "dev-preview-student",
        email: "estudante@trilhaneon.local",
      },
      isDevPreview: true,
    },
    profile: {
      id: "dev-preview-student",
      email: "estudante@trilhaneon.local",
      role: "student",
      full_name: "Estudante Preview [DEV]",
      phone: "(81) 99999-0000",
      has_whatsapp: true,
      birth_date: "2000-01-15",
      is_minor: false,
      profile_completed: true,
    },
    enrollment: {
      id: "dev-preview-enrollment",
      cohort_id: "dev-cohort-1",
      status: "active",
      access_status: "active",
      manual_access_override: false,
      next_due_date: null,
      completed_main_bootcamp: false,
      completed_at: null,
      platform_access_until: null,
      has_extra_module: false,
      extra_access_until: null,
      applied_discount_cents: 0,
      cohort: {
        id: "dev-cohort-1",
        journey_id: "jrn-bootcamp-full-stack",
        code: "T01-2026",
        name: "Turma 01 — Full Stack Neon",
        starts_at: "2026-01-12",
        ends_at: null,
        min_duration_months: 10,
        weekly_hours: 4,
        class_schedule: [
          { day: "TUE", start: "19:00", end: "21:00" },
          { day: "THU", start: "19:00", end: "21:00" },
        ],
        timezone: "America/Sao_Paulo",
        meeting_url: "https://meet.google.com",
        status: "active",
      },
    },
  };
}

export function AuthProvider({ children }) {
  const [devPreviewRole, setDevPreviewRole] = useState(readDevPreviewRole);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [viewAsStudent, setViewAsStudent] = useState(false);
  const [loading, setLoading] = useState(
    () => isSupabaseConfigured && !readDevPreviewRole()
  );
  const [validatedInviteKey, setValidatedInviteKey] = useState("");

  const loadRemoteUserContext = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      setEnrollment(null);
      return;
    }
    const ctx = await profileService.fetchUserContext(userId);
    setProfile(ctx.profile);
    setEnrollment(ctx.enrollment);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let isMounted = true;

    authService
      .getSession()
      .then(async ({ session: currentSession }) => {
        if (!isMounted) return;
        setSession(currentSession);
        if (currentSession?.user?.id) {
          await loadRemoteUserContext(currentSession.user.id);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    const subscription = authService.onAuthStateChange((nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      if (nextSession?.user?.id) {
        loadRemoteUserContext(nextSession.user.id).finally(() => {
          if (isMounted) setLoading(false);
        });
      } else {
        setProfile(null);
        setEnrollment(null);
        setViewAsStudent(false);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadRemoteUserContext]);

  const enterDevPreview = useCallback((nextRole = "student") => {
    if (!import.meta.env.DEV) return;
    const normalized = nextRole === "admin_master" ? "admin_master" : "student";
    try {
      window.sessionStorage.setItem(DEV_PREVIEW_STORAGE_KEY, normalized);
    } catch {
      // ignora indisponibilidade de sessionStorage
    }
    setDevPreviewRole(normalized);
    setViewAsStudent(false);
    setLoading(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await loadRemoteUserContext(session.user.id);
    }
  }, [session, loadRemoteUserContext]);

  const signOut = useCallback(async () => {
    if (devPreviewRole) {
      try {
        window.sessionStorage.removeItem(DEV_PREVIEW_STORAGE_KEY);
      } catch {
        // ignora indisponibilidade de sessionStorage
      }
      setDevPreviewRole(null);
      setViewAsStudent(false);
      setValidatedInviteKey("");
      return;
    }

    await authService.signOut();
    setSession(null);
    setProfile(null);
    setEnrollment(null);
    setViewAsStudent(false);
    setValidatedInviteKey("");
  }, [devPreviewRole]);

  const devBundle = useMemo(
    () => (!session ? buildDevPreviewBundle(devPreviewRole) : null),
    [session, devPreviewRole]
  );

  const activeSession = session ?? devBundle?.session ?? null;
  const activeProfile = session ? profile : (devBundle?.profile ?? null);
  const activeEnrollment = session
    ? enrollment
    : (devBundle?.enrollment ?? null);
  const isDevPreview = Boolean(!session && devBundle);

  const role = activeProfile?.role ?? "student";
  const isAdminMaster = role === "admin_master";

  const accessState = useMemo(
    () =>
      evaluateAccessState({
        enrollment: activeEnrollment,
        isAdmin: isAdminMaster,
      }),
    [activeEnrollment, isAdminMaster]
  );

  const defaultAuthenticatedPath = useMemo(() => {
    if (!activeSession?.user) return "/login";
    if (isAdminMaster && !viewAsStudent) return "/admin";
    if (!isAdminMaster && activeProfile && !activeProfile.profile_completed) {
      return "/completar-perfil";
    }
    if (!isAdminMaster && accessState.isBlocked) {
      return "/acesso-bloqueado";
    }
    return "/home";
  }, [activeSession, isAdminMaster, viewAsStudent, activeProfile, accessState]);

  const value = {
    session: activeSession,
    user: activeSession?.user ?? null,
    profile: activeProfile,
    enrollment: activeEnrollment,
    cohort: activeEnrollment?.cohort ?? null,
    role,
    isAdminMaster,
    accessState,
    viewAsStudent,
    setViewAsStudent,
    defaultAuthenticatedPath,
    isAuthenticated: Boolean(activeSession?.user),
    isDevPreview,
    loading,
    isSupabaseConfigured,
    validatedInviteKey,
    setValidatedInviteKey,
    enterDevPreview,
    refreshProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
  }
  return context;
}
