import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const NOT_CONFIGURED_ERROR = new Error(
  "SUPABASE_NÃO_CONFIGURADO: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY em .env.local."
);

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw NOT_CONFIGURED_ERROR;
  }
  return supabase;
}

export const authService = {
  async getSession() {
    if (!isSupabaseConfigured || !supabase) {
      return { session: null, error: null };
    }
    const { data, error } = await supabase.auth.getSession();
    return { session: data?.session ?? null, error };
  },

  onAuthStateChange(callback) {
    if (!isSupabaseConfigured || !supabase) {
      return { unsubscribe: () => {} };
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
    return {
      unsubscribe: () => data.subscription.unsubscribe(),
    };
  },

  async signIn({ email, password }) {
    const client = requireClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
    return data;
  },

  async signUp({ email, password }) {
    const client = requireClient();
    const { data, error } = await client.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async resetPassword(email) {
    const client = requireClient();
    const { error } = await client.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${window.location.origin}/login`,
      }
    );
    if (error) throw error;
  },

  async updateProfile({ email, password }) {
    const client = requireClient();
    const payload = {};
    if (email) payload.email = email.trim().toLowerCase();
    if (password) payload.password = password;

    const { data, error } = await client.auth.updateUser(payload);
    if (error) throw error;
    return data;
  },
};
