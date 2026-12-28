// Edge Function Supabase: admin-delete-user
// Exclusão permanente segura (Hard Delete) em auth.users + auditoria imutável.
// Referências: ARCHITECTURE.md (ADR-011) | REQUIREMENTS.md (RF-022, RNF-002, RNF-015)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "METHOD_NOT_ALLOWED" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "UNAUTHORIZED" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: "SERVER_MISCONFIGURED" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Valida JWT do solicitante com o anon client
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user: caller },
      error: callerError,
    } = await userClient.auth.getUser();

    if (callerError || !caller) {
      return new Response(JSON.stringify({ error: "INVALID_TOKEN" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Cliente privilegiado exclusivamente server-side
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: callerProfile, error: roleError } = await adminClient
      .from("profiles")
      .select("role, deleted_at")
      .eq("id", caller.id)
      .maybeSingle();

    if (
      roleError ||
      callerProfile?.role !== "admin_master" ||
      callerProfile?.deleted_at !== null
    ) {
      return new Response(JSON.stringify({ error: "FORBIDDEN_ADMIN_ONLY" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Valida payload e dupla confirmação (RNF-015)
    const body = await req.json();
    const targetUserId = String(body?.targetUserId ?? "").trim();
    const confirmationText = String(body?.confirmationText ?? "").trim();
    const reason = String(body?.reason ?? "").trim() || "Hard delete pelo Adm Master";

    if (!targetUserId) {
      return new Response(JSON.stringify({ error: "MISSING_TARGET_USER_ID" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (targetUserId === caller.id) {
      return new Response(
        JSON.stringify({ error: "CANNOT_DELETE_OWN_ADMIN_ACCOUNT" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: targetProfile } = await adminClient
      .from("profiles")
      .select("id, email, full_name, role")
      .eq("id", targetUserId)
      .maybeSingle();

    const expectedEmail = (targetProfile?.email ?? "").toLowerCase();
    const validConfirmation =
      confirmationText.toUpperCase() === "DELETAR" ||
      (expectedEmail && confirmationText.toLowerCase() === expectedEmail);

    if (!validConfirmation) {
      return new Response(
        JSON.stringify({ error: "CONFIRMATION_MISMATCH" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // 4. Registra trilha imutável antes da remoção definitiva
    await adminClient.from("admin_audit_logs").insert({
      admin_id: caller.id,
      target_table: "auth.users",
      target_id: targetUserId,
      action: "hard_delete",
      before_data: targetProfile ?? { id: targetUserId },
      after_data: null,
      reason,
    });

    // 5. Remove permanentemente de auth.users (cascade limpa tabelas dependentes)
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(
      targetUserId
    );
    if (deleteError) {
      return new Response(
        JSON.stringify({ error: "DELETE_FAILED", detail: deleteError.message }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(JSON.stringify({ deleted: true, targetUserId }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "INTERNAL_ERROR" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
