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

export const inviteService = {
  async validateInviteKey(rawKey) {
    const client = requireClient();
    const normalizedKey = rawKey.trim().toUpperCase();

    const { data, error } = await client.rpc("validate_invite_key", {
      p_key: normalizedKey,
    });

    if (error) throw error;
    return Boolean(data);
  },

  async consumeInviteKey(rawKey) {
    const client = requireClient();
    const normalizedKey = rawKey.trim().toUpperCase();

    const { data, error } = await client.rpc("consume_invite_key", {
      p_key: normalizedKey,
    });

    if (error) throw error;
    return Boolean(data);
  },
};
