import { createContext, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { isSupabaseConfigured } from "@/lib/supabase";
import { authService } from "@/services/authService";

const AuthContext = createContext(null);
const DEV_PREVIEW_STORAGE_KEY = "codewave_dev_preview";

const DEV_PREVIEW_SESSION = {
  user: {
    id: "dev-preview-user",
    email: "dev@trilhaneon.local",
  },
  isDevPreview: true,
};

function readDevPreviewState() {
  if (!import.meta.env.DEV) return false;
  try {
    return window.sessionStorage.getItem(DEV_PREVIEW_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [devPreview, setDevPreview] = useState(readDevPreviewState);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(
    () => isSupabaseConfigured && !readDevPreviewState()
  );
  const [validatedInviteKey, setValidatedInviteKey] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let isMounted = true;

    authService
      .getSession()
      .then(({ session: currentSession }) => {
        if (isMounted) {
          setSession(currentSession);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    const subscription = authService.onAuthStateChange((nextSession) => {
      if (isMounted) {
        setSession(nextSession);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function enterDevPreview() {
    if (!import.meta.env.DEV) return;
    try {
      window.sessionStorage.setItem(DEV_PREVIEW_STORAGE_KEY, "1");
    } catch {
      // ignora indisponibilidade de sessionStorage
    }
    setDevPreview(true);
    setLoading(false);
  }

  async function signOut() {
    if (devPreview) {
      try {
        window.sessionStorage.removeItem(DEV_PREVIEW_STORAGE_KEY);
      } catch {
        // ignora indisponibilidade de sessionStorage
      }
      setDevPreview(false);
      setValidatedInviteKey("");
      return;
    }

    await authService.signOut();
    setSession(null);
    setValidatedInviteKey("");
  }

  const activeSession = session ?? (devPreview ? DEV_PREVIEW_SESSION : null);
  const isDevPreview = Boolean(!session && devPreview);

  const value = {
    session: activeSession,
    user: activeSession?.user ?? null,
    isAuthenticated: Boolean(activeSession?.user),
    isDevPreview,
    loading,
    isSupabaseConfigured,
    validatedInviteKey,
    setValidatedInviteKey,
    enterDevPreview,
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
