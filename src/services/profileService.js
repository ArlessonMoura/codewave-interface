import { optimizeImageToWebp } from "@/lib/imageOptimizer";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const DAY_MS = 24 * 60 * 60 * 1000;

export function calculateAge(birthDate) {
  if (!birthDate) return null;
  const parsed = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < parsed.getDate())
  ) {
    age -= 1;
  }
  return age;
}

export function isMinorFromBirthDate(birthDate) {
  const age = calculateAge(birthDate);
  return age !== null && age < 18;
}

function computeDaysOverdue(nextDueDate) {
  if (!nextDueDate) return 0;
  const due = new Date(`${nextDueDate}T00:00:00`);
  if (Number.isNaN(due.getTime())) return 0;

  const now = new Date();
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const diffDays = Math.floor((todayMidnight.getTime() - due.getTime()) / DAY_MS);
  return diffDays > 0 ? diffDays : 0;
}

/**
 * Avalia deterministicamente o estado de acesso do estudante (BR-015, BR-021, ADR-012):
 * - Adm Master: acesso irrestrito.
 * - manual_access_override = true: libera acesso imediatamente.
 * - Dias 1..7 de atraso: softLockLevel = "notice".
 * - Dias 8..10 de atraso: softLockLevel = "warning".
 * - Dia 11+ de atraso ou access_status = "blocked_overdue": bloqueio automático.
 * - Pós-conclusão (+1 ano): bloqueia se platform_access_until já expirou.
 */
export function evaluateAccessState({ enrollment, isAdmin = false }) {
  if (isAdmin) {
    return {
      status: "active",
      isBlocked: false,
      blockReason: null,
      daysOverdue: 0,
      daysRemainingBeforeBlock: null,
      softLockLevel: "none",
      canAccessExtra: true,
      canRequestExtra: false,
    };
  }

  if (!enrollment) {
    return {
      status: "active",
      isBlocked: false,
      blockReason: null,
      daysOverdue: 0,
      daysRemainingBeforeBlock: null,
      softLockLevel: "none",
      canAccessExtra: false,
      canRequestExtra: false,
    };
  }

  const completedMain = Boolean(enrollment.completed_main_bootcamp);
  const hasExtra = Boolean(enrollment.has_extra_module);
  const canAccessExtra = completedMain && hasExtra;
  const canRequestExtra = completedMain && !hasExtra;

  if (enrollment.manual_access_override) {
    return {
      status: "active",
      isBlocked: false,
      blockReason: null,
      daysOverdue: 0,
      daysRemainingBeforeBlock: null,
      softLockLevel: "none",
      canAccessExtra,
      canRequestExtra,
    };
  }

  if (enrollment.access_status === "blocked_manual") {
    return {
      status: "blocked_manual",
      isBlocked: true,
      blockReason:
        "Seu acesso foi temporariamente suspenso pela coordenação. Entre em contato pelo WhatsApp para regularização.",
      daysOverdue: 0,
      daysRemainingBeforeBlock: 0,
      softLockLevel: "blocked",
      canAccessExtra: false,
      canRequestExtra: false,
    };
  }

  if (
    enrollment.access_status === "expired_post_grad" ||
    (completedMain &&
      enrollment.platform_access_until &&
      Date.now() > new Date(enrollment.platform_access_until).getTime())
  ) {
    return {
      status: "expired_post_grad",
      isBlocked: true,
      blockReason:
        "O período de 1 ano de acesso após a conclusão do curso foi encerrado. Fale com a coordenação para renovação ou módulo especial.",
      daysOverdue: 0,
      daysRemainingBeforeBlock: 0,
      softLockLevel: "blocked",
      canAccessExtra: false,
      canRequestExtra: false,
    };
  }

  const daysOverdue = computeDaysOverdue(enrollment.next_due_date);

  if (enrollment.access_status === "blocked_overdue" || daysOverdue > 10) {
    return {
      status: "blocked_overdue",
      isBlocked: true,
      blockReason:
        "Seu acesso foi suspenso automaticamente após ultrapassar o limite de 10 dias de atraso na mensalidade.",
      daysOverdue,
      daysRemainingBeforeBlock: 0,
      softLockLevel: "blocked",
      canAccessExtra: false,
      canRequestExtra: false,
    };
  }

  if (daysOverdue >= 8) {
    return {
      status: "grace_period",
      isBlocked: false,
      blockReason: null,
      daysOverdue,
      daysRemainingBeforeBlock: Math.max(0, 10 - daysOverdue),
      softLockLevel: "warning",
      canAccessExtra,
      canRequestExtra,
    };
  }

  if (daysOverdue >= 1) {
    return {
      status: "grace_period",
      isBlocked: false,
      blockReason: null,
      daysOverdue,
      daysRemainingBeforeBlock: 10 - daysOverdue,
      softLockLevel: "notice",
      canAccessExtra,
      canRequestExtra,
    };
  }

  return {
    status: completedMain ? "alumni_active" : "active",
    isBlocked: false,
    blockReason: null,
    daysOverdue: 0,
    daysRemainingBeforeBlock: null,
    softLockLevel: "none",
    canAccessExtra,
    canRequestExtra,
  };
}

export const profileService = {
  async fetchUserContext(userId) {
    if (!isSupabaseConfigured || !supabase || !userId) {
      return { profile: null, enrollment: null };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select(
        "id, email, role, full_name, avatar_url, phone, has_whatsapp, address_cep, address_street, address_number, address_complement, address_neighborhood, address_city, address_state, birth_date, is_minor, profile_completed, was_referred, referred_by_user_id, referred_by_name"
      )
      .eq("id", userId)
      .is("deleted_at", null)
      .maybeSingle();

    if (profileError) {
      return { profile: null, enrollment: null };
    }

    const { data: enrollment } = await supabase
      .from("enrollments")
      .select(
        "id, cohort_id, status, access_status, manual_access_override, next_due_date, completed_main_bootcamp, completed_at, platform_access_until, has_extra_module, extra_access_until, applied_discount_cents, cohort:cohorts(id, journey_id, code, name, starts_at, ends_at, min_duration_months, weekly_hours, class_schedule, timezone, meeting_url, status)"
      )
      .eq("user_id", userId)
      .is("deleted_at", null)
      .order("enrolled_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return {
      profile: profile ?? null,
      enrollment: enrollment ?? null,
    };
  },

  async saveStudentOnboarding(userId, { profileData, guardianData }) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error("SUPABASE_NÃO_CONFIGURADO");
    }

    const isMinor = isMinorFromBirthDate(profileData.birth_date);

    const { error: profileError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          ...profileData,
          is_minor: isMinor,
          profile_completed: true,
        },
        { onConflict: "id" }
      );

    if (profileError) {
      throw profileError;
    }

    if (isMinor && guardianData) {
      const { error: guardianError } = await supabase
        .from("guardian_consents")
        .upsert(
          {
            student_id: userId,
            ...guardianData,
            terms_version: "v2.0",
            accepted_at: new Date().toISOString(),
            verification_status: "pending",
          },
          { onConflict: "student_id" }
        );

      if (guardianError) {
        throw guardianError;
      }
    }

    return this.fetchUserContext(userId);
  },

  async uploadAvatar(userId, file) {
    if (!file) return null;
    const allowed = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/gif",
    ];
    if (!allowed.includes(file.type)) {
      throw new Error("FORMATO_AVATAR_INVÁLIDO");
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new Error("AVATAR_MUITO_GRANDE");
    }

    const optimized = await optimizeImageToWebp(file, {
      maxWidth: 256,
      maxHeight: 256,
      quality: 0.82,
    });

    if (!isSupabaseConfigured || !supabase || !userId) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("ERRO_LEITURA_AVATAR"));
        reader.readAsDataURL(optimized);
      });
    }

    const ext =
      optimized.type === "image/webp"
        ? "webp"
        : optimized.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `${userId}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, optimized, {
        upsert: true,
        contentType: optimized.type,
        cacheControl: "31536000",
      });

    if (uploadError) throw uploadError;

    const { data: publicData } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    const avatarUrl = `${publicData.publicUrl}?v=${Date.now()}`;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: avatarUrl })
      .eq("id", userId);

    if (updateError) throw updateError;
    return avatarUrl;
  },

  async removeAvatar(userId) {
    if (!isSupabaseConfigured || !supabase || !userId) return;
    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url: null })
      .eq("id", userId);
    if (error) throw error;
  },
};
