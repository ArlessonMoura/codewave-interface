import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { evaluateAccessState } from "@/services/profileService";

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateSecureInviteCode() {
  const bytes = new Uint8Array(10);
  window.crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < 10; i += 1) {
    code += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
  }
  return code;
}

export function formatCurrencyBrl(cents = 0) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format((Number(cents) || 0) / 100);
}

function isoDaysAgo(days) {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function isoDaysFromNow(days) {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return d.toISOString();
}

// =============================================================================
// Store interativo exclusivo para PREVIEW_ADM_MASTER em DEV (sem persistir em produção)
// =============================================================================
function createInitialDevStore() {
  return {
    cohorts: [
      {
        id: "cohort-t01",
        code: "T01-NEON-2026",
        name: "Turma 01 — Full Stack Noturno",
        ideal_students: 20,
        max_students: 30,
        weekly_hours: 4,
        min_duration_months: 10,
        base_monthly_fee_cents: 17000,
        startup_challenge_enabled: true,
        status: "active",
        starts_at: "2026-02-01",
        class_schedule: [
          { day: "TUE", start: "19:00", end: "21:00" },
          { day: "THU", start: "19:00", end: "21:00" },
        ],
        timezone: "America/Sao_Paulo",
        meeting_url: "https://meet.google.com/abc-defg-hij",
        deleted_at: null,
      },
      {
        id: "cohort-t02",
        code: "T02-CYBER-2026",
        name: "Turma 02 — Terça + Sábado",
        ideal_students: 20,
        max_students: 25,
        weekly_hours: 5,
        min_duration_months: 10,
        base_monthly_fee_cents: 21000,
        startup_challenge_enabled: false,
        status: "active",
        starts_at: "2026-06-01",
        class_schedule: [
          { day: "TUE", start: "19:00", end: "21:00" },
          { day: "SAT", start: "09:00", end: "12:00" },
        ],
        timezone: "America/Sao_Paulo",
        meeting_url: "",
        deleted_at: null,
      },
    ],
    students: [
      {
        id: "stu-001",
        full_name: "Lucas Andrade",
        email: "lucas.andrade@aluno.dev",
        phone: "(81) 99812-3344",
        has_whatsapp: true,
        birth_date: "1999-05-14",
        is_minor: false,
        role: "student",
        profile_completed: true,
        address_city: "Recife",
        address_state: "PE",
        cohort_id: "cohort-t01",
        cohort_name: "Turma 01 — Full Stack Noturno",
        base_monthly_fee_cents: 17000,
        enrollment_status: "active",
        access_status: "active",
        manual_access_override: false,
        next_due_date: isoDaysFromNow(12).slice(0, 10),
        completed_main_bootcamp: false,
        platform_access_until: null,
        has_extra_module: false,
        applied_discount_cents: 0,
        discount_notes: "",
        was_referred: false,
        referred_by_name: null,
        active_referred_count: 2,
        inactive_referred_count: 0,
        progress_pct: 84,
        days_since_activity: 2,
        paid_current_month: true,
        guardian: null,
        deleted_at: null,
      },
      {
        id: "stu-002",
        full_name: "Mariana Costa",
        email: "mariana.costa@aluno.dev",
        phone: "(81) 99744-1122",
        has_whatsapp: true,
        birth_date: "2001-08-22",
        is_minor: false,
        role: "student",
        profile_completed: true,
        address_city: "Olinda",
        address_state: "PE",
        cohort_id: "cohort-t01",
        cohort_name: "Turma 01 — Full Stack Noturno",
        base_monthly_fee_cents: 17000,
        enrollment_status: "active",
        access_status: "active",
        manual_access_override: false,
        next_due_date: isoDaysFromNow(10).slice(0, 10),
        completed_main_bootcamp: false,
        platform_access_until: null,
        has_extra_module: false,
        applied_discount_cents: 2000,
        discount_notes: "Desconto manual de 2 indicações (Turma 01)",
        was_referred: true,
        referred_by_name: "Lucas Andrade",
        active_referred_count: 1,
        inactive_referred_count: 1,
        progress_pct: 68,
        days_since_activity: 4,
        paid_current_month: true,
        guardian: null,
        deleted_at: null,
      },
      {
        id: "stu-003",
        full_name: "Pedro Henrique Silva",
        email: "pedro.silva@aluno.dev",
        phone: "(81) 99601-5500",
        has_whatsapp: true,
        birth_date: "2010-03-11",
        is_minor: true,
        role: "student",
        profile_completed: true,
        address_city: "Jaboatão",
        address_state: "PE",
        cohort_id: "cohort-t02",
        cohort_name: "Turma 02 — Sábados Intensivo",
        base_monthly_fee_cents: 21000,
        enrollment_status: "active",
        access_status: "grace_period",
        manual_access_override: false,
        next_due_date: isoDaysAgo(8),
        completed_main_bootcamp: false,
        platform_access_until: null,
        has_extra_module: false,
        applied_discount_cents: 0,
        discount_notes: "",
        was_referred: true,
        referred_by_name: "Lucas Andrade",
        active_referred_count: 0,
        inactive_referred_count: 0,
        progress_pct: 32,
        days_since_activity: 17,
        paid_current_month: false,
        guardian: {
          guardian_name: "Cláudia Silva",
          guardian_cpf: "123.***.***-90",
          relationship: "Mãe",
          guardian_whatsapp: "(81) 99911-2233",
          verification_status: "pending",
        },
        deleted_at: null,
      },
      {
        id: "stu-004",
        full_name: "Beatriz Ferreira",
        email: "beatriz.ferreira@aluno.dev",
        phone: "(81) 99522-7788",
        has_whatsapp: true,
        birth_date: "1997-11-04",
        is_minor: false,
        role: "student",
        profile_completed: true,
        address_city: "Recife",
        address_state: "PE",
        cohort_id: "cohort-t01",
        cohort_name: "Turma 01 — Full Stack Noturno",
        base_monthly_fee_cents: 17000,
        enrollment_status: "completed",
        access_status: "alumni_active",
        manual_access_override: false,
        next_due_date: null,
        completed_main_bootcamp: true,
        platform_access_until: isoDaysFromNow(22),
        has_extra_module: false,
        applied_discount_cents: 0,
        discount_notes: "",
        was_referred: false,
        referred_by_name: null,
        active_referred_count: 0,
        inactive_referred_count: 0,
        progress_pct: 100,
        days_since_activity: 5,
        paid_current_month: true,
        guardian: null,
        deleted_at: null,
      },
      {
        id: "stu-005",
        full_name: "Rafael Mendes",
        email: "rafael.mendes@aluno.dev",
        phone: "(81) 99123-4567",
        has_whatsapp: false,
        birth_date: "1996-02-19",
        is_minor: false,
        role: "student",
        profile_completed: true,
        address_city: "Paulista",
        address_state: "PE",
        cohort_id: "cohort-t02",
        cohort_name: "Turma 02 — Sábados Intensivo",
        base_monthly_fee_cents: 21000,
        enrollment_status: "active",
        access_status: "blocked_overdue",
        manual_access_override: false,
        next_due_date: isoDaysAgo(14),
        completed_main_bootcamp: false,
        platform_access_until: null,
        has_extra_module: false,
        applied_discount_cents: 0,
        discount_notes: "",
        was_referred: false,
        referred_by_name: null,
        active_referred_count: 0,
        inactive_referred_count: 0,
        progress_pct: 19,
        days_since_activity: 21,
        paid_current_month: false,
        guardian: null,
        deleted_at: null,
      },
    ],
    invites: [
      {
        id: "inv-001",
        key: "NEON26A9K4",
        cohort_id: "cohort-t01",
        cohort_code: "T01-NEON-2026",
        target_role: "student",
        is_used: false,
        expires_at: isoDaysFromNow(14),
        created_at: isoDaysAgo(2),
      },
      {
        id: "inv-002",
        key: "CYBR26M7P2",
        cohort_id: "cohort-t02",
        cohort_code: "T02-CYBER-2026",
        target_role: "student",
        is_used: true,
        expires_at: null,
        created_at: isoDaysAgo(10),
      },
    ],
    auditLogs: [
      {
        id: "aud-001",
        target_table: "enrollments",
        target_id: "stu-002",
        action: "discount",
        reason: "Aplicado desconto manual de R$ 20,00 (2 indicações ativas).",
        created_at: isoDaysAgo(25),
      },
    ],
  };
}

let devStore = createInitialDevStore();

function computeReferralAlert(student) {
  const activeRefs = Number(student.active_referred_count || 0);
  const applied = Number(student.applied_discount_cents || 0);
  if (activeRefs >= 2 && applied === 0) return "eligible_needs_apply";
  if (activeRefs < 2 && applied > 0) return "lost_eligibility_needs_review";
  return "ok";
}

function enrichStudents(students) {
  return students.map((student) => {
    const access = evaluateAccessState({
      enrollment: {
        access_status: student.access_status,
        manual_access_override: student.manual_access_override,
        next_due_date: student.next_due_date,
        completed_main_bootcamp: student.completed_main_bootcamp,
        platform_access_until: student.platform_access_until,
        has_extra_module: student.has_extra_module,
      },
      isAdmin: student.role === "admin_master",
    });

    const referralAlert = computeReferralAlert(student);
    const netMonthlyCents = Math.max(
      0,
      Number(student.base_monthly_fee_cents || 0) -
        Number(student.applied_discount_cents || 0)
    );

    return {
      ...student,
      computedAccess: access,
      referral_alert: referralAlert,
      net_monthly_cents: netMonthlyCents,
    };
  });
}

export function buildDashboardMetrics({ students, cohorts }) {
  const activeRecords = students.filter(
    (s) => !s.deleted_at && s.role !== "admin_master"
  );
  const activeCohorts = cohorts.filter(
    (c) => !c.deleted_at && (c.status === "active" || c.status === "open")
  );

  let expectedMrrCents = 0;
  let realizedMrrCents = 0;
  let totalDiscountCents = 0;
  let overdueAmountCents = 0;
  let studentsWithDiscount = 0;
  let studentsWithoutDiscount = 0;
  let activeCount = 0;
  let graceCount = 0;
  let blockedCount = 0;
  let alumniCount = 0;

  const actionQueue = [];

  activeRecords.forEach((student) => {
    const st = student.computedAccess.status;
    if (st === "alumni_active") alumniCount += 1;
    else if (student.computedAccess.isBlocked) blockedCount += 1;
    else if (st === "grace_period") graceCount += 1;
    else activeCount += 1;

    if (student.enrollment_status === "active") {
      expectedMrrCents += student.net_monthly_cents;
      totalDiscountCents += Number(student.applied_discount_cents || 0);
      if (student.paid_current_month) {
        realizedMrrCents += student.net_monthly_cents;
      } else {
        overdueAmountCents += student.net_monthly_cents;
      }
      if (Number(student.applied_discount_cents || 0) > 0) {
        studentsWithDiscount += 1;
      } else {
        studentsWithoutDiscount += 1;
      }
    }

    if (student.referral_alert === "lost_eligibility_needs_review") {
      actionQueue.push({
        id: `ref-lost-${student.id}`,
        studentId: student.id,
        severity: "high",
        category: "INDICAÇÃO",
        title: `${student.full_name} perdeu elegibilidade de desconto`,
        detail: `Desconto atual ${formatCurrencyBrl(
          student.applied_discount_cents
        )} com apenas ${student.active_referred_count} indicado ativo.`,
      });
    } else if (student.referral_alert === "eligible_needs_apply") {
      actionQueue.push({
        id: `ref-gain-${student.id}`,
        studentId: student.id,
        severity: "success",
        category: "INDICAÇÃO",
        title: `${student.full_name} atingiu ${student.active_referred_count} indicações ativas`,
        detail: "Elegível para avaliação e aplicação manual de desconto.",
      });
    }

    if (
      student.is_minor &&
      student.guardian?.verification_status === "pending"
    ) {
      actionQueue.push({
        id: `minor-${student.id}`,
        studentId: student.id,
        severity: "medium",
        category: "MENOR < 18",
        title: `${student.full_name} aguarda validação do responsável`,
        detail: `Responsável: ${student.guardian.guardian_name} (${student.guardian.relationship})`,
      });
    }

    if (student.computedAccess.softLockLevel === "warning") {
      actionQueue.push({
        id: `overdue-warn-${student.id}`,
        studentId: student.id,
        severity: "high",
        category: "INADIMPLÊNCIA",
        title: `${student.full_name} está no dia ${student.computedAccess.daysOverdue} de atraso`,
        detail: `Bloqueio automático em ${student.computedAccess.daysRemainingBeforeBlock} dia(s).`,
      });
    }

    if (student.platform_access_until) {
      const daysLeft = Math.ceil(
        (new Date(student.platform_access_until).getTime() - Date.now()) /
          (24 * 60 * 60 * 1000)
      );
      if (daysLeft > 0 && daysLeft <= 30) {
        actionQueue.push({
          id: `alumni-exp-${student.id}`,
          studentId: student.id,
          severity: "medium",
          category: "PÓS-CURSO +1 ANO",
          title: `Acesso pós-conclusão de ${student.full_name} expira em ${daysLeft} dias`,
          detail: "Avaliar oferta do Módulo Especial ou extensão de prazo.",
        });
      }
    }
  });

  const atRiskStudents = activeRecords.filter(
    (s) =>
      !s.completed_main_bootcamp &&
      Number(s.days_since_activity || 0) >= 14
  );

  const specialFunnel = activeRecords.filter(
    (s) =>
      !s.has_extra_module &&
      (s.completed_main_bootcamp || Number(s.progress_pct || 0) >= 80)
  );

  const cohortPerformance = cohorts
    .filter((c) => !c.deleted_at)
    .map((cohort) => {
      const cohortStudents = activeRecords.filter(
        (s) => s.cohort_id === cohort.id
      );
      const count = cohortStudents.length;
      const avgProgress =
        count > 0
          ? Math.round(
              cohortStudents.reduce(
                (acc, s) => acc + Number(s.progress_pct || 0),
                0
              ) / count
            )
          : 0;
      const expected = cohortStudents
        .filter((s) => s.enrollment_status === "active")
        .reduce((acc, s) => acc + s.net_monthly_cents, 0);
      const realized = cohortStudents
        .filter((s) => s.enrollment_status === "active" && s.paid_current_month)
        .reduce((acc, s) => acc + s.net_monthly_cents, 0);

      return {
        id: cohort.id,
        code: cohort.code,
        name: cohort.name,
        studentsCount: count,
        maxStudents: cohort.max_students,
        avgProgress,
        expectedMrrBrl: Math.round(expected / 100),
        realizedMrrBrl: Math.round(realized / 100),
      };
    });

  return {
    totalStudents: activeRecords.length,
    activeCount,
    graceCount,
    blockedCount,
    alumniCount,
    totalCohorts: cohorts.filter((c) => !c.deleted_at).length,
    activeCohortsCount: activeCohorts.length,
    expectedMrrCents,
    realizedMrrCents,
    totalDiscountCents,
    overdueAmountCents,
    studentsWithDiscount,
    studentsWithoutDiscount,
    atRiskStudents,
    specialFunnel,
    cohortPerformance,
    actionQueue,
  };
}

const PROFILE_COLS =
  "id, email, role, full_name, avatar_url, phone, has_whatsapp, birth_date, is_minor, profile_completed, address_city, address_state, was_referred, referred_by_name, deleted_at, created_at";
const ENROLLMENT_COLS =
  "id, user_id, cohort_id, bundle_id, status, access_status, manual_access_override, next_due_date, completed_main_bootcamp, platform_access_until, has_extra_module, applied_discount_cents, discount_notes, deleted_at";
const BUNDLE_COLS =
  "id, user_id, name, base_total_cents, discount_cents, final_amount_cents, due_day, status, notes, deleted_at, created_at";
const COHORT_COLS =
  "id, journey_id, code, name, ideal_students, max_students, weekly_hours, min_duration_months, base_monthly_fee_cents, startup_challenge_enabled, status, starts_at, ends_at, class_schedule, timezone, meeting_url, deleted_at";
const GUARDIAN_COLS =
  "student_id, guardian_name, relationship, guardian_whatsapp, verification_status";
const REFERRAL_COLS =
  "user_id, active_referred_count, inactive_referred_count";
const INVITE_COLS =
  "id, key, cohort_id, target_role, is_used, expires_at, created_at";
const AUDIT_COLS =
  "id, target_table, target_id, action, reason, created_at";

function trimAuditPayload(data) {
  if (!data || typeof data !== "object") return data ?? null;
  const slim = {};
  Object.entries(data).forEach(([k, v]) => {
    if (typeof v === "string" && v.length > 300) {
      slim[k] = `${v.slice(0, 300)}...`;
    } else if (k !== "content_html" && k !== "content_json") {
      slim[k] = v;
    }
  });
  return slim;
}

function mergeStudentRecords({
  profiles,
  enrollments,
  cohorts,
  bundles = [],
  guardians,
  referrals,
}) {
  const cohortMap = new Map((cohorts ?? []).map((c) => [c.id, c]));
  const guardianMap = new Map((guardians ?? []).map((g) => [g.student_id, g]));
  const referralMap = new Map((referrals ?? []).map((r) => [r.user_id, r]));
  const bundleMap = new Map(
    (bundles ?? []).filter((b) => !b.deleted_at).map((b) => [b.id, b])
  );
  const bundlesByUser = new Map();
  (bundles ?? [])
    .filter((b) => !b.deleted_at)
    .forEach((b) => {
      const arr = bundlesByUser.get(b.user_id) ?? [];
      arr.push(b);
      bundlesByUser.set(b.user_id, arr);
    });

  const enrollmentsByUser = new Map();
  (enrollments ?? [])
    .filter((e) => !e.deleted_at)
    .forEach((e) => {
      const arr = enrollmentsByUser.get(e.user_id) ?? [];
      const cohort = e.cohort_id ? cohortMap.get(e.cohort_id) : null;
      arr.push({
        ...e,
        cohort_code: cohort?.code ?? "",
        cohort_name: cohort?.name ?? "Sem turma",
        base_monthly_fee_cents: cohort?.base_monthly_fee_cents ?? 17000,
        bundle: e.bundle_id ? (bundleMap.get(e.bundle_id) ?? null) : null,
      });
      enrollmentsByUser.set(e.user_id, arr);
    });

  const merged = (profiles ?? [])
    .filter((prof) => prof.role !== "admin_master")
    .map((prof) => {
      const userEnrollments = enrollmentsByUser.get(prof.id) ?? [];
      const userBundles = bundlesByUser.get(prof.id) ?? [];
      const enr = userEnrollments[0] ?? null;
      const cohort = enr?.cohort_id ? cohortMap.get(enr.cohort_id) : null;
      const ref = referralMap.get(prof.id);
      const hasEnrollment = Boolean(enr);

      // Soma mensalidade sem duplicar pacotes consolidados
      const countedBundles = new Set();
      let totalBaseCents = 0;
      let totalDiscountCents = 0;
      userEnrollments.forEach((item) => {
        if (item.status !== "active") return;
        if (item.bundle && item.bundle.status === "active") {
          if (!countedBundles.has(item.bundle.id)) {
            countedBundles.add(item.bundle.id);
            totalBaseCents += Number(item.bundle.base_total_cents || 0);
            totalDiscountCents += Number(item.bundle.discount_cents || 0);
          }
        } else {
          totalBaseCents += Number(item.base_monthly_fee_cents || 0);
          totalDiscountCents += Number(item.applied_discount_cents || 0);
        }
      });

      return {
        ...prof,
        enrollment_id: enr?.id ?? null,
        cohort_id: enr?.cohort_id ?? null,
        cohort_name:
          userEnrollments.length > 1
            ? `${cohort?.name ?? "Turma"} (+${userEnrollments.length - 1})`
            : (cohort?.name ?? "Sem turma"),
        enrollments: userEnrollments,
        bundles: userBundles,
        base_monthly_fee_cents: hasEnrollment
          ? totalBaseCents || (cohort?.base_monthly_fee_cents ?? 17000)
          : 0,
        enrollment_status: hasEnrollment ? (enr.status ?? "active") : "unassigned",
        access_status: enr?.access_status ?? "active",
        manual_access_override: Boolean(enr?.manual_access_override),
        next_due_date: enr?.next_due_date ?? null,
        completed_main_bootcamp: Boolean(enr?.completed_main_bootcamp),
        platform_access_until: enr?.platform_access_until ?? null,
        has_extra_module: Boolean(enr?.has_extra_module),
        applied_discount_cents: hasEnrollment
          ? totalDiscountCents
          : Number(enr?.applied_discount_cents ?? 0),
        discount_notes: enr?.discount_notes ?? "",
        active_referred_count: Number(ref?.active_referred_count ?? 0),
        inactive_referred_count: Number(ref?.inactive_referred_count ?? 0),
        progress_pct: 0,
        days_since_activity: 0,
        paid_current_month: hasEnrollment
          ? enr.access_status === "active" || enr.access_status === "alumni_active"
          : true,
        guardian: guardianMap.get(prof.id) ?? null,
      };
    });

  return enrichStudents(merged);
}

export const adminService = {
  /** Consulta focada apenas em Turmas (evita 6 queries desnecessárias) */
  async loadCohorts({ isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      return [...devStore.cohorts];
    }
    const { data, error } = await supabase
      .from("cohorts")
      .select(COHORT_COLS)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return data ?? [];
  },

  /** Consulta focada apenas em Convites + códigos de Turmas (com paginação limite 100) */
  async loadInvites({ isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      return {
        invites: [...devStore.invites],
        cohorts: [...devStore.cohorts],
      };
    }
    const [{ data: invites }, { data: cohorts }] = await Promise.all([
      supabase
        .from("invite_keys")
        .select(INVITE_COLS)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("cohorts")
        .select("id, code, name, deleted_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    const cohortMap = new Map((cohorts ?? []).map((c) => [c.id, c]));
    return {
      invites: (invites ?? []).map((inv) => ({
        ...inv,
        cohort_code: inv.cohort_id
          ? (cohortMap.get(inv.cohort_id)?.code ?? "—")
          : "Geral",
      })),
      cohorts: cohorts ?? [],
    };
  },

  /** Consulta focada na página Alunos & Financeiro (sem buscar invite_keys) */
  async loadStudents({ isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const studentsWithMulti = devStore.students.map((s) => ({
        ...s,
        enrollments:
          Array.isArray(s.enrollments) && s.enrollments.length > 0
            ? s.enrollments
            : [
                {
                  id: s.enrollment_id || `enr-${s.id}`,
                  user_id: s.id,
                  cohort_id: s.cohort_id,
                  cohort_name: s.cohort_name,
                  bundle_id: null,
                  status: s.enrollment_status || "active",
                  access_status: s.access_status,
                  manual_access_override: s.manual_access_override,
                  next_due_date: s.next_due_date,
                  completed_main_bootcamp: s.completed_main_bootcamp,
                  platform_access_until: s.platform_access_until,
                  has_extra_module: s.has_extra_module,
                  applied_discount_cents: s.applied_discount_cents,
                  discount_notes: s.discount_notes,
                  base_monthly_fee_cents: s.base_monthly_fee_cents,
                },
              ],
        bundles: Array.isArray(s.bundles) ? s.bundles : [],
      }));
      return {
        source: "dev_preview",
        students: enrichStudents(studentsWithMulti),
        cohorts: [...devStore.cohorts],
        auditLogs: [...devStore.auditLogs],
      };
    }

    const [
      { data: profiles },
      { data: enrollments },
      { data: cohorts },
      { data: bundles },
      { data: guardians },
      { data: referrals },
      { data: auditLogs },
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select(PROFILE_COLS)
        .eq("role", "student")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("enrollments").select(ENROLLMENT_COLS).limit(400),
      supabase
        .from("cohorts")
        .select("id, journey_id, code, name, base_monthly_fee_cents, status, deleted_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("billing_bundles")
        .select(BUNDLE_COLS)
        .is("deleted_at", null)
        .limit(250),
      supabase.from("guardian_consents").select(GUARDIAN_COLS).limit(200),
      supabase.from("v_referral_eligibility").select(REFERRAL_COLS).limit(200),
      supabase
        .from("admin_audit_logs")
        .select(AUDIT_COLS)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    return {
      source: "supabase",
      students: mergeStudentRecords({
        profiles,
        enrollments,
        cohorts,
        bundles,
        guardians,
        referrals,
      }),
      cohorts: cohorts ?? [],
      auditLogs: auditLogs ?? [],
    };
  },

  /** Snapshot executivo de BI (/admin — sem carregar invite_keys nem audit_logs) */
  async loadSnapshot({ isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const enriched = enrichStudents(devStore.students);
      return {
        source: "dev_preview",
        students: enriched,
        cohorts: [...devStore.cohorts],
        invites: [...devStore.invites],
        auditLogs: [...devStore.auditLogs],
        metrics: buildDashboardMetrics({
          students: enriched,
          cohorts: devStore.cohorts,
        }),
      };
    }

    try {
      const [
        { data: profiles },
        { data: enrollments },
        { data: cohorts },
        { data: bundles },
        { data: guardians },
        { data: referrals },
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select(PROFILE_COLS)
          .eq("role", "student")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase.from("enrollments").select(ENROLLMENT_COLS).limit(400),
        supabase
          .from("cohorts")
          .select(COHORT_COLS)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("billing_bundles")
          .select(BUNDLE_COLS)
          .is("deleted_at", null)
          .limit(250),
        supabase.from("guardian_consents").select(GUARDIAN_COLS).limit(200),
        supabase.from("v_referral_eligibility").select(REFERRAL_COLS).limit(200),
      ]);

      const enriched = mergeStudentRecords({
        profiles,
        enrollments,
        cohorts,
        bundles,
        guardians,
        referrals,
      });

      return {
        source: "supabase",
        students: enriched,
        cohorts: cohorts ?? [],
        invites: [],
        auditLogs: [],
        metrics: buildDashboardMetrics({
          students: enriched,
          cohorts: cohorts ?? [],
        }),
      };
    } catch {
      const enriched = enrichStudents(devStore.students);
      return {
        source: "dev_preview",
        students: enriched,
        cohorts: [...devStore.cohorts],
        invites: [...devStore.invites],
        auditLogs: [...devStore.auditLogs],
        metrics: buildDashboardMetrics({
          students: enriched,
          cohorts: devStore.cohorts,
        }),
      };
    }
  },

  async updateStudentState({
    isDevPreview,
    adminId,
    student,
    enrollmentId = null,
    patch,
    reason = "Alteração manual pelo Adm Master",
  }) {
    const targetEnrollmentId = enrollmentId || student.enrollment_id;

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      devStore = {
        ...devStore,
        students: devStore.students.map((s) => {
          if (s.id !== student.id) return s;
          const nextGuardian =
            patch.guardian_verification_status && s.guardian
              ? {
                  ...s.guardian,
                  verification_status: patch.guardian_verification_status,
                }
              : s.guardian;
          const nextEnrollments = Array.isArray(s.enrollments)
            ? s.enrollments.map((enr) =>
                enr.id === targetEnrollmentId ? { ...enr, ...patch } : enr
              )
            : s.enrollments;
          return {
            ...s,
            ...(targetEnrollmentId === (s.enrollment_id || `enr-${s.id}`) ||
            !targetEnrollmentId
              ? patch
              : {}),
            enrollments: nextEnrollments,
            guardian: nextGuardian,
          };
        }),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            target_table: "enrollments",
            target_id: targetEnrollmentId || student.id,
            action: patch.applied_discount_cents !== undefined ? "discount" : "override",
            reason,
            created_at: new Date().toISOString(),
          },
          ...devStore.auditLogs,
        ],
      };
      return true;
    }

    if (targetEnrollmentId) {
      const enrollmentPatch = {};
      const allowedEnrollmentKeys = [
        "access_status",
        "manual_access_override",
        "next_due_date",
        "completed_main_bootcamp",
        "platform_access_until",
        "has_extra_module",
        "applied_discount_cents",
        "discount_notes",
        "bundle_id",
      ];
      allowedEnrollmentKeys.forEach((key) => {
        if (patch[key] !== undefined) enrollmentPatch[key] = patch[key];
      });
      if (patch.applied_discount_cents !== undefined) {
        enrollmentPatch.discount_updated_by = adminId;
        enrollmentPatch.discount_updated_at = new Date().toISOString();
      }
      if (Object.keys(enrollmentPatch).length > 0) {
        const { error } = await supabase
          .from("enrollments")
          .update(enrollmentPatch)
          .eq("id", targetEnrollmentId);
        if (error) throw error;
      }
    }

    if (patch.role !== undefined || patch.deleted_at !== undefined) {
      const profilePatch = {};
      if (patch.role !== undefined) profilePatch.role = patch.role;
      if (patch.deleted_at !== undefined) {
        profilePatch.deleted_at = patch.deleted_at;
      }
      const { error } = await supabase
        .from("profiles")
        .update(profilePatch)
        .eq("id", student.id);
      if (error) throw error;
    }

    if (patch.guardian_verification_status) {
      const { error } = await supabase
        .from("guardian_consents")
        .update({
          verification_status: patch.guardian_verification_status,
          verified_by: adminId,
          verified_at: new Date().toISOString(),
        })
        .eq("student_id", student.id);
      if (error) throw error;
    }

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "enrollments",
      target_id: student.id,
      action:
        patch.deleted_at !== undefined
          ? "soft_delete"
          : patch.applied_discount_cents !== undefined
            ? "discount"
            : "override",
      before_data: trimAuditPayload({
        access_status: student.access_status,
        applied_discount_cents: student.applied_discount_cents,
      }),
      after_data: trimAuditPayload(patch),
      reason,
    });

    return true;
  },

  async hardDeleteStudent({
    isDevPreview,
    student,
    confirmationText,
    reason,
  }) {
    const normalizedConfirm = String(confirmationText ?? "").trim();
    const valid =
      normalizedConfirm.toUpperCase() === "DELETAR" ||
      normalizedConfirm.toLowerCase() === (student.email ?? "").toLowerCase();

    if (!valid) {
      throw new Error("CONFIRMAÇÃO_INVÁLIDA");
    }

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      devStore = {
        ...devStore,
        students: devStore.students.filter((s) => s.id !== student.id),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            target_table: "auth.users",
            target_id: student.id,
            action: "hard_delete",
            reason: reason || `Exclusão definitiva de ${student.email}`,
            created_at: new Date().toISOString(),
          },
          ...devStore.auditLogs,
        ],
      };
      return true;
    }

    const { error } = await supabase.functions.invoke("admin-delete-user", {
      body: {
        targetUserId: student.id,
        confirmationText: normalizedConfirm,
        reason,
      },
    });

    if (error) throw error;
    return true;
  },

  async saveCohort({ isDevPreview, adminId, cohort }) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const exists = devStore.cohorts.some((c) => c.id === cohort.id);
      const nextCohort = exists
        ? { ...cohort }
        : { ...cohort, id: `cohort-${Date.now()}`, deleted_at: null };
      devStore = {
        ...devStore,
        cohorts: exists
          ? devStore.cohorts.map((c) => (c.id === cohort.id ? nextCohort : c))
          : [nextCohort, ...devStore.cohorts],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            target_table: "cohorts",
            target_id: nextCohort.code,
            action: exists ? "update" : "create",
            reason: `Turma ${nextCohort.code} salva pelo Adm Master`,
            created_at: new Date().toISOString(),
          },
          ...devStore.auditLogs,
        ],
      };
      return nextCohort;
    }

    const payload = {
      journey_id: cohort.journey_id || null,
      code: cohort.code.trim().toUpperCase(),
      name: cohort.name.trim(),
      ideal_students: Number(cohort.ideal_students),
      max_students: Number(cohort.max_students),
      weekly_hours: Number(cohort.weekly_hours),
      min_duration_months: Number(cohort.min_duration_months),
      base_monthly_fee_cents: Number(cohort.base_monthly_fee_cents),
      startup_challenge_enabled: Boolean(cohort.startup_challenge_enabled),
      status: cohort.status || "active",
      starts_at: cohort.starts_at || null,
      class_schedule: Array.isArray(cohort.class_schedule)
        ? cohort.class_schedule
        : [],
      timezone: cohort.timezone || "America/Sao_Paulo",
      meeting_url: cohort.meeting_url?.trim() || null,
    };

    if (cohort.id) {
      const { error } = await supabase
        .from("cohorts")
        .update(payload)
        .eq("id", cohort.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("cohorts").insert(payload);
      if (error) throw error;
    }

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "cohorts",
      target_id: payload.code,
      action: cohort.id ? "update" : "create",
      after_data: payload,
      reason: `Gestão de turma ${payload.code}`,
    });

    return payload;
  },

  async deleteCohort({ isDevPreview, adminId, cohort }) {
    const nowIso = new Date().toISOString();
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      devStore = {
        ...devStore,
        cohorts: devStore.cohorts.map((c) =>
          c.id === cohort.id
            ? { ...c, deleted_at: nowIso, status: "archived" }
            : c
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            target_table: "cohorts",
            target_id: cohort.code,
            action: "soft_delete",
            reason: `Turma ${cohort.code} arquivada`,
            created_at: nowIso,
          },
          ...devStore.auditLogs,
        ],
      };
      return true;
    }

    const { error } = await supabase
      .from("cohorts")
      .update({ deleted_at: nowIso, status: "archived" })
      .eq("id", cohort.id);
    if (error) throw error;

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "cohorts",
      target_id: cohort.id,
      action: "soft_delete",
      before_data: { code: cohort.code, status: cohort.status },
      after_data: { status: "archived", deleted_at: nowIso },
      reason: `Turma ${cohort.code} arquivada`,
    });

    return true;
  },

  async restoreCohort({ isDevPreview, adminId, cohort }) {
    const nowIso = new Date().toISOString();
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      devStore = {
        ...devStore,
        cohorts: devStore.cohorts.map((c) =>
          c.id === cohort.id
            ? { ...c, deleted_at: null, status: "active" }
            : c
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            target_table: "cohorts",
            target_id: cohort.code,
            action: "update",
            reason: `Turma ${cohort.code} restaurada`,
            created_at: nowIso,
          },
          ...devStore.auditLogs,
        ],
      };
      return true;
    }

    const { error } = await supabase
      .from("cohorts")
      .update({ deleted_at: null, status: "active", updated_at: nowIso })
      .eq("id", cohort.id);
    if (error) throw error;

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "cohorts",
      target_id: cohort.id,
      action: "update",
      before_data: { code: cohort.code, status: "archived" },
      after_data: { status: "active", deleted_at: null },
      reason: `Turma ${cohort.code} restaurada pelo Adm Master`,
    });

    return true;
  },

  async hardDeleteCohort({ isDevPreview, adminId, cohort, confirmationText }) {
    const normalized = String(confirmationText ?? "").trim().toUpperCase();
    const expectedCode = String(cohort?.code ?? "").trim().toUpperCase();
    const valid =
      normalized === "DELETAR" ||
      (Boolean(expectedCode) && normalized === expectedCode);

    if (!valid) {
      throw new Error("CONFIRMAÇÃO_INVÁLIDA");
    }

    const nowIso = new Date().toISOString();
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      devStore = {
        ...devStore,
        cohorts: devStore.cohorts.filter((c) => c.id !== cohort.id),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            target_table: "cohorts",
            target_id: cohort.code,
            action: "hard_delete",
            reason: `Turma ${cohort.code} excluída definitivamente`,
            created_at: nowIso,
          },
          ...devStore.auditLogs,
        ],
      };
      return true;
    }

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "cohorts",
      target_id: cohort.id,
      action: "hard_delete",
      before_data: { code: cohort.code, name: cohort.name },
      after_data: null,
      reason: `Exclusão definitiva da turma ${cohort.code} pelo Adm Master`,
    });

    const { error } = await supabase
      .from("cohorts")
      .delete()
      .eq("id", cohort.id);
    if (error) throw error;

    return true;
  },

  async generateInviteBatch({
    isDevPreview,
    count = 1,
    cohortId = null,
    cohortCode = "Geral",
    targetRole = "student",
    expiresInDays = 14,
  }) {
    const qty = Math.min(30, Math.max(1, Number(count) || 1));
    const expiresAt =
      Number(expiresInDays) > 0
        ? isoDaysFromNow(Number(expiresInDays))
        : null;

    const batch = Array.from({ length: qty }).map(() => ({
      key: generateSecureInviteCode(),
      cohort_id: cohortId || null,
      target_role: targetRole === "admin_master" ? "admin_master" : "student",
      expires_at: expiresAt,
    }));

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const created = batch.map((row, idx) => ({
        ...row,
        id: `inv-${Date.now()}-${idx}`,
        cohort_code: cohortCode || "Geral",
        is_used: false,
        created_at: new Date().toISOString(),
      }));
      devStore = {
        ...devStore,
        invites: [...created, ...devStore.invites],
      };
      return created;
    }

    const { data, error } = await supabase
      .from("invite_keys")
      .insert(batch)
      .select("*");
    if (error) throw error;
    return data ?? [];
  },

  async deleteInvite({ isDevPreview, inviteId }) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      devStore = {
        ...devStore,
        invites: devStore.invites.filter((i) => i.id !== inviteId),
      };
      return true;
    }
    const { error } = await supabase
      .from("invite_keys")
      .delete()
      .eq("id", inviteId);
    if (error) throw error;
    return true;
  },

  /** Matricula um estudante já cadastrado em uma nova trilha/turma (multi-trilha) */
  async enrollStudentInCohort({
    isDevPreview,
    adminId,
    userId,
    cohortId,
    nextDueDate = null,
    reason = "Nova matrícula adicionada pelo Adm Master",
  }) {
    if (!userId || !cohortId) throw new Error("DADOS_OBRIGATÓRIOS");

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const cohort = devStore.cohorts.find((c) => c.id === cohortId);
      const created = {
        id: `enr-${Date.now()}`,
        user_id: userId,
        cohort_id: cohortId,
        cohort_code: cohort?.code ?? "",
        cohort_name: cohort?.name ?? "Turma",
        base_monthly_fee_cents: cohort?.base_monthly_fee_cents ?? 17000,
        bundle_id: null,
        bundle: null,
        status: "active",
        access_status: "active",
        manual_access_override: false,
        next_due_date: nextDueDate || null,
        completed_main_bootcamp: false,
        platform_access_until: null,
        has_extra_module: false,
        applied_discount_cents: 0,
        discount_notes: "",
      };
      devStore = {
        ...devStore,
        students: devStore.students.map((s) =>
          s.id === userId
            ? {
                ...s,
                enrollments: [...(s.enrollments ?? []), created],
              }
            : s
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            target_table: "enrollments",
            target_id: created.id,
            action: "create",
            reason,
            created_at: new Date().toISOString(),
          },
          ...devStore.auditLogs,
        ],
      };
      return created;
    }

    const { data, error } = await supabase
      .from("enrollments")
      .upsert(
        {
          user_id: userId,
          cohort_id: cohortId,
          status: "active",
          access_status: "active",
          next_due_date: nextDueDate || null,
          deleted_at: null,
        },
        { onConflict: "user_id,cohort_id" }
      )
      .select(ENROLLMENT_COLS)
      .single();
    if (error) throw error;

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "enrollments",
      target_id: data.id,
      action: "create",
      after_data: trimAuditPayload({ user_id: userId, cohort_id: cohortId }),
      reason,
    });

    return data;
  },

  /** Cria pacote/combo financeiro consolidado (desconto manual) mantendo bloqueio individual por matrícula */
  async saveBillingBundle({
    isDevPreview,
    adminId,
    userId,
    bundle,
    enrollmentIds = [],
  }) {
    if (!userId || !bundle?.name || enrollmentIds.length < 2) {
      throw new Error("PACOTE_INVÁLIDO");
    }

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const created = {
        id: `bnd-${Date.now()}`,
        user_id: userId,
        name: bundle.name,
        base_total_cents: bundle.base_total_cents,
        discount_cents: bundle.discount_cents,
        final_amount_cents: bundle.final_amount_cents,
        due_day: bundle.due_day || 10,
        status: "active",
        notes: bundle.notes || "",
        created_at: new Date().toISOString(),
      };
      devStore = {
        ...devStore,
        students: devStore.students.map((s) =>
          s.id === userId
            ? {
                ...s,
                bundles: [created, ...(s.bundles ?? [])],
                enrollments: (s.enrollments ?? []).map((enr) =>
                  enrollmentIds.includes(enr.id)
                    ? { ...enr, bundle_id: created.id, bundle: created }
                    : enr
                ),
              }
            : s
        ),
      };
      return created;
    }

    const { data, error } = await supabase
      .from("billing_bundles")
      .insert({
        user_id: userId,
        name: bundle.name,
        base_total_cents: bundle.base_total_cents,
        discount_cents: bundle.discount_cents,
        final_amount_cents: bundle.final_amount_cents,
        due_day: bundle.due_day || 10,
        status: "active",
        notes: bundle.notes || null,
        created_by: adminId,
      })
      .select(BUNDLE_COLS)
      .single();
    if (error) throw error;

    const { error: linkErr } = await supabase
      .from("enrollments")
      .update({ bundle_id: data.id })
      .in("id", enrollmentIds)
      .eq("user_id", userId);
    if (linkErr) throw linkErr;

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "billing_bundles",
      target_id: data.id,
      action: "discount",
      after_data: trimAuditPayload({
        name: data.name,
        discount_cents: data.discount_cents,
        final_amount_cents: data.final_amount_cents,
        enrollment_count: enrollmentIds.length,
      }),
      reason: `Pacote financeiro "${data.name}" criado com desconto manual de ${formatCurrencyBrl(
        data.discount_cents
      )}`,
    });

    return data;
  },

  async deleteBillingBundle({ isDevPreview, adminId, userId, bundleId }) {
    if (!bundleId) return true;

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      devStore = {
        ...devStore,
        students: devStore.students.map((s) =>
          s.id === userId
            ? {
                ...s,
                bundles: (s.bundles ?? []).filter((b) => b.id !== bundleId),
                enrollments: (s.enrollments ?? []).map((enr) =>
                  enr.bundle_id === bundleId
                    ? { ...enr, bundle_id: null, bundle: null }
                    : enr
                ),
              }
            : s
        ),
      };
      return true;
    }

    await supabase
      .from("enrollments")
      .update({ bundle_id: null })
      .eq("bundle_id", bundleId);

    const { error } = await supabase
      .from("billing_bundles")
      .update({ deleted_at: new Date().toISOString(), status: "cancelled" })
      .eq("id", bundleId);
    if (error) throw error;

    await supabase.from("admin_audit_logs").insert({
      admin_id: adminId,
      target_table: "billing_bundles",
      target_id: bundleId,
      action: "soft_delete",
      reason: "Pacote financeiro desfeito (matrículas mantidas individualmente)",
    });
    return true;
  },
};
