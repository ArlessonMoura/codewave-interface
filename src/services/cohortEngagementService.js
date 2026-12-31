import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const DEV_MISSIONS_KEY = "codewave_dev_missions_v1";
const DEV_QUESTIONS_KEY = "codewave_dev_meet_questions_v1";
const DEV_DIRECT_MESSAGES_KEY = "codewave_dev_direct_messages_v1";

function buildDefaultDevDirectMessages() {
  return [
    {
      id: "dev-dm-1",
      user_id: "dev-preview-student",
      cohort_id: "dev-cohort-1",
      kind: "notice",
      title: "Feedback do professor sobre sua última entrega",
      body: "Excelente organização nas rotas! Antes da próxima aula ao vivo, dê uma olhada no tratamento de erros assíncronos no Express.",
      action_label: "Revisar Express",
      action_url: "/trilha/express",
      is_read: false,
      read_at: null,
      is_active: true,
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

function buildDefaultDevMissions() {
  const nextThu = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  nextThu.setHours(19, 0, 0, 0);
  return [
    {
      id: "dev-mission-1",
      cohort_id: "dev-cohort-1",
      kind: "mission",
      title: "Missão da Semana: Subir rota /login com JWT no Express",
      body: "Antes da aula ao vivo de quinta-feira, revise middlewares e abra sua branch com a rota de autenticação funcionando localmente.",
      action_label: "Ir para trilha Express",
      action_url: "/trilha/express",
      due_at: nextThu.toISOString(),
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: "dev-notice-1",
      cohort_id: null,
      kind: "notice",
      title: "Aviso: Tragam o .env configurado antes do Meet",
      body: "Na aula ao vivo vamos testar a conexão real com PostgreSQL + Sequelize. Já deixem o banco local rodando.",
      action_label: "",
      action_url: "",
      due_at: null,
      is_active: true,
      created_at: new Date().toISOString(),
    },
  ];
}

function buildDefaultDevQuestions() {
  return [
    {
      id: "dev-q-1",
      cohort_id: "dev-cohort-1",
      author_id: "dev-stu-2",
      author_display_name: "Marina R.",
      track_slug: "express",
      lesson_title: "Middlewares e tratamento de erros",
      title: "Diferença entre next() e next(err) no Express",
      details:
        "Quando passo um erro dentro do catch assíncrono, o middleware de erro global só dispara se eu chamar next(err)?",
      code_snippet:
        "app.get('/users', async (req, res, next) => {\n  try {\n    const data = await getUsers();\n    res.json(data);\n  } catch (err) {\n    next(err);\n  }\n});",
      status: "open",
      admin_answer: "",
      answered_at: null,
      created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      votes: ["dev-stu-2", "dev-stu-3"],
    },
    {
      id: "dev-q-2",
      cohort_id: "dev-cohort-1",
      author_id: "dev-preview-student",
      author_display_name: "Estudante Preview",
      track_slug: "postgre",
      lesson_title: "Joins e Relacionamentos",
      title: "Quando usar INNER JOIN vs LEFT JOIN em listagens?",
      details:
        "Na listagem de alunos sem matrícula ainda, o INNER JOIN estava escondendo eles.",
      code_snippet: "",
      status: "answered",
      admin_answer:
        "Use LEFT JOIN sempre que a tabela da direita puder estar vazia (ex.: aluno recém-cadastrado sem matrícula ainda). O INNER JOIN só retorna registros que existem dos dois lados.",
      answered_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
      votes: ["dev-preview-student"],
    },
  ];
}

function readDevList(key, fallbackFactory) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignora
  }
  const initial = fallbackFactory();
  try {
    window.localStorage.setItem(key, JSON.stringify(initial));
  } catch {
    // ignora
  }
  return initial;
}

function writeDevList(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // ignora
  }
}

export function formatShortDisplayName(fullName = "", email = "") {
  const clean = String(fullName || "").trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
  }
  if (email) return String(email).split("@")[0];
  return "Estudante";
}

function normalizeQuestionRow(row, currentUserId) {
  const votesArr = Array.isArray(row.votes)
    ? row.votes
    : Array.isArray(row.meet_question_votes)
      ? row.meet_question_votes.map((v) => v.user_id)
      : [];

  return {
    id: row.id,
    cohort_id: row.cohort_id ?? null,
    author_id: row.author_id,
    author_display_name: row.author_display_name || "Estudante",
    track_slug: row.track_slug || "",
    lesson_title: row.lesson_title || "",
    title: row.title,
    details: row.details || "",
    code_snippet: row.code_snippet || "",
    status: row.status === "answered" ? "answered" : "open",
    admin_answer: row.admin_answer || "",
    answered_at: row.answered_at || null,
    created_at: row.created_at,
    votes: votesArr,
    voteCount: votesArr.length,
    hasVoted: Boolean(currentUserId && votesArr.includes(currentUserId)),
  };
}

export function sortMeetQuestions(list = []) {
  return [...list].sort((a, b) => {
    if (a.status !== b.status) return a.status === "open" ? -1 : 1;
    if (a.status === "open" && b.voteCount !== a.voteCount) {
      return b.voteCount - a.voteCount;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export const cohortEngagementService = {
  // ---------------- MISSÕES DA SEMANA & MURAL DE AVISOS ----------------

  async loadStudentMissions({
    cohortId = null,
    cohortIds = null,
    isDevPreview = false,
  } = {}) {
    const ids = Array.isArray(cohortIds)
      ? [...new Set(cohortIds.filter(Boolean))]
      : cohortId
        ? [cohortId]
        : [];

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_MISSIONS_KEY, buildDefaultDevMissions);
      return list.filter(
        (m) => m.is_active && (!m.cohort_id || ids.includes(m.cohort_id))
      );
    }

    let query = supabase
      .from("cohort_missions")
      .select(
        "id, cohort_id, kind, title, body, action_label, action_url, due_at, is_active, created_at"
      )
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(30);

    if (ids.length > 0) {
      query = query.or(`cohort_id.is.null,cohort_id.in.(${ids.join(",")})`);
    } else {
      query = query.is("cohort_id", null);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },

  // ---------------- MENSAGENS DIRETAS PARA UM ALUNO ESPECÍFICO ----------------

  async loadMyDirectMessages({ userId = null, isDevPreview = false } = {}) {
    if (!userId) return [];
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(
        DEV_DIRECT_MESSAGES_KEY,
        buildDefaultDevDirectMessages
      );
      return list.filter((m) => m.is_active && m.user_id === userId);
    }

    const { data, error } = await supabase
      .from("student_messages")
      .select(
        "id, user_id, cohort_id, kind, title, body, action_label, action_url, is_read, read_at, is_active, created_at"
      )
      .eq("user_id", userId)
      .eq("is_active", true)
      .order("is_read", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) throw error;
    return data ?? [];
  },

  async markDirectMessageRead({ messageId, isDevPreview = false } = {}) {
    if (!messageId) return;
    const nowIso = new Date().toISOString();
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(
        DEV_DIRECT_MESSAGES_KEY,
        buildDefaultDevDirectMessages
      );
      writeDevList(
        DEV_DIRECT_MESSAGES_KEY,
        list.map((m) =>
          m.id === messageId ? { ...m, is_read: true, read_at: nowIso } : m
        )
      );
      return;
    }

    const { error } = await supabase
      .from("student_messages")
      .update({ is_read: true, read_at: nowIso })
      .eq("id", messageId);
    if (error) throw error;
  },

  async loadAdminStudentMessages({ userId, isDevPreview = false } = {}) {
    if (!userId) return [];
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(
        DEV_DIRECT_MESSAGES_KEY,
        buildDefaultDevDirectMessages
      );
      return list.filter((m) => m.user_id === userId);
    }

    const { data, error } = await supabase
      .from("student_messages")
      .select(
        "id, user_id, cohort_id, kind, title, body, action_label, action_url, is_read, read_at, is_active, created_at"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    return data ?? [];
  },

  async sendStudentMessage({
    isDevPreview = false,
    adminId = null,
    userId,
    cohortId = null,
    kind = "notice",
    title,
    body = "",
    actionLabel = "",
    actionUrl = "",
  }) {
    const cleanTitle = String(title || "").trim();
    if (!userId || !cleanTitle) throw new Error("DADOS_OBRIGATÓRIOS");

    const row = {
      user_id: userId,
      cohort_id: cohortId || null,
      kind: ["notice", "mission", "alert"].includes(kind) ? kind : "notice",
      title: cleanTitle,
      body: String(body || "").trim(),
      action_label: String(actionLabel || "").trim() || null,
      action_url: String(actionUrl || "").trim() || null,
      is_read: false,
      is_active: true,
      created_by: adminId,
    };

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(
        DEV_DIRECT_MESSAGES_KEY,
        buildDefaultDevDirectMessages
      );
      const created = {
        id: `dev-dm-${Date.now()}`,
        ...row,
        read_at: null,
        created_at: new Date().toISOString(),
      };
      writeDevList(DEV_DIRECT_MESSAGES_KEY, [created, ...list]);
      return created;
    }

    const { data, error } = await supabase
      .from("student_messages")
      .insert(row)
      .select(
        "id, user_id, cohort_id, kind, title, body, action_label, action_url, is_read, read_at, is_active, created_at"
      )
      .single();
    if (error) throw error;
    return data;
  },

  async deleteStudentMessage({ messageId, isDevPreview = false } = {}) {
    if (!messageId) return;
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(
        DEV_DIRECT_MESSAGES_KEY,
        buildDefaultDevDirectMessages
      );
      writeDevList(
        DEV_DIRECT_MESSAGES_KEY,
        list.filter((m) => m.id !== messageId)
      );
      return;
    }

    const { error } = await supabase
      .from("student_messages")
      .delete()
      .eq("id", messageId);
    if (error) throw error;
  },

  async loadAdminMissions({ isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      return readDevList(DEV_MISSIONS_KEY, buildDefaultDevMissions);
    }

    const { data, error } = await supabase
      .from("cohort_missions")
      .select(
        "id, cohort_id, kind, title, body, action_label, action_url, due_at, is_active, created_at"
      )
      .order("is_active", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(60);

    if (error) throw error;
    return data ?? [];
  },

  async saveMission({ isDevPreview = false, userId = null, mission }) {
    const payload = {
      cohort_id: mission.cohort_id || null,
      kind: mission.kind === "notice" ? "notice" : "mission",
      title: String(mission.title || "").trim(),
      body: String(mission.body || "").trim(),
      action_label: String(mission.action_label || "").trim() || null,
      action_url: String(mission.action_url || "").trim() || null,
      due_at: mission.due_at ? new Date(mission.due_at).toISOString() : null,
      is_active: mission.is_active !== false,
    };

    if (!payload.title) {
      throw new Error("TÍTULO_OBRIGATÓRIO");
    }

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_MISSIONS_KEY, buildDefaultDevMissions);
      if (mission.id) {
        const next = list.map((item) =>
          item.id === mission.id ? { ...item, ...payload } : item
        );
        writeDevList(DEV_MISSIONS_KEY, next);
        return next.find((item) => item.id === mission.id);
      }
      const created = {
        id: `dev-m-${Date.now()}`,
        ...payload,
        created_at: new Date().toISOString(),
      };
      writeDevList(DEV_MISSIONS_KEY, [created, ...list]);
      return created;
    }

    if (mission.id) {
      const { data, error } = await supabase
        .from("cohort_missions")
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq("id", mission.id)
        .select(
          "id, cohort_id, kind, title, body, action_label, action_url, due_at, is_active, created_at"
        )
        .single();
      if (error) throw error;
      return data;
    }

    const { data, error } = await supabase
      .from("cohort_missions")
      .insert({ ...payload, created_by: userId })
      .select(
        "id, cohort_id, kind, title, body, action_label, action_url, due_at, is_active, created_at"
      )
      .single();
    if (error) throw error;
    return data;
  },

  async toggleMissionActive({ isDevPreview = false, missionId, isActive }) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_MISSIONS_KEY, buildDefaultDevMissions);
      const next = list.map((m) =>
        m.id === missionId ? { ...m, is_active: Boolean(isActive) } : m
      );
      writeDevList(DEV_MISSIONS_KEY, next);
      return;
    }

    const { error } = await supabase
      .from("cohort_missions")
      .update({
        is_active: Boolean(isActive),
        updated_at: new Date().toISOString(),
      })
      .eq("id", missionId);
    if (error) throw error;
  },

  async deleteMission({ isDevPreview = false, missionId }) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_MISSIONS_KEY, buildDefaultDevMissions);
      writeDevList(
        DEV_MISSIONS_KEY,
        list.filter((m) => m.id !== missionId)
      );
      return;
    }

    const { error } = await supabase
      .from("cohort_missions")
      .delete()
      .eq("id", missionId);
    if (error) throw error;
  },

  // ---------------- FILA DE DÚVIDAS PARA O MEET ----------------

  async loadMeetQuestions({
    cohortId = null,
    userId = null,
    isAdmin = false,
    isDevPreview = false,
  } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_QUESTIONS_KEY, buildDefaultDevQuestions);
      const filtered = isAdmin
        ? cohortId
          ? list.filter((q) => q.cohort_id === cohortId)
          : list
        : list.filter(
            (q) =>
              q.author_id === userId ||
              (cohortId && q.cohort_id === cohortId)
          );
      return sortMeetQuestions(
        filtered.map((q) => normalizeQuestionRow(q, userId))
      );
    }

    let query = supabase
      .from("meet_questions")
      .select(
        "id, cohort_id, author_id, author_display_name, track_slug, lesson_title, title, details, code_snippet, status, admin_answer, answered_at, created_at, meet_question_votes(user_id)"
      )
      .order("created_at", { ascending: false })
      .limit(120);

    if (cohortId) {
      query = query.eq("cohort_id", cohortId);
    }

    const { data, error } = await query;
    if (error) throw error;

    return sortMeetQuestions(
      (data ?? []).map((row) => normalizeQuestionRow(row, userId))
    );
  },

  async createMeetQuestion({
    isDevPreview = false,
    userId,
    authorDisplayName,
    cohortId = null,
    trackSlug = "",
    lessonTitle = "",
    title,
    details = "",
    codeSnippet = "",
  }) {
    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) throw new Error("TÍTULO_OBRIGATÓRIO");

    const row = {
      cohort_id: cohortId || null,
      author_id: userId,
      author_display_name: authorDisplayName || "Estudante",
      track_slug: String(trackSlug || "").trim() || null,
      lesson_title: String(lessonTitle || "").trim() || null,
      title: cleanTitle,
      details: String(details || "").trim(),
      code_snippet: String(codeSnippet || "").trim() || null,
      status: "open",
    };

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_QUESTIONS_KEY, buildDefaultDevQuestions);
      const created = {
        id: `dev-q-${Date.now()}`,
        ...row,
        admin_answer: "",
        answered_at: null,
        created_at: new Date().toISOString(),
        votes: userId ? [userId] : [],
      };
      writeDevList(DEV_QUESTIONS_KEY, [created, ...list]);
      return normalizeQuestionRow(created, userId);
    }

    const { data, error } = await supabase
      .from("meet_questions")
      .insert(row)
      .select(
        "id, cohort_id, author_id, author_display_name, track_slug, lesson_title, title, details, code_snippet, status, admin_answer, answered_at, created_at"
      )
      .single();
    if (error) throw error;

    // Auto-voto do autor (+1)
    if (userId) {
      await supabase
        .from("meet_question_votes")
        .insert({ question_id: data.id, user_id: userId });
    }

    return normalizeQuestionRow(
      { ...data, votes: userId ? [userId] : [] },
      userId
    );
  },

  async toggleQuestionVote({
    isDevPreview = false,
    questionId,
    userId,
    currentlyVoted,
  }) {
    if (!questionId || !userId) return;

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_QUESTIONS_KEY, buildDefaultDevQuestions);
      const next = list.map((q) => {
        if (q.id !== questionId) return q;
        const votes = Array.isArray(q.votes) ? q.votes : [];
        const has = votes.includes(userId);
        return {
          ...q,
          votes: has ? votes.filter((id) => id !== userId) : [...votes, userId],
        };
      });
      writeDevList(DEV_QUESTIONS_KEY, next);
      return;
    }

    if (currentlyVoted) {
      const { error } = await supabase
        .from("meet_question_votes")
        .delete()
        .eq("question_id", questionId)
        .eq("user_id", userId);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("meet_question_votes")
        .insert({ question_id: questionId, user_id: userId });
      if (error) throw error;
    }
  },

  async answerMeetQuestion({
    isDevPreview = false,
    questionId,
    adminId,
    answer,
  }) {
    const cleanAnswer = String(answer || "").trim();
    const nowIso = new Date().toISOString();

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_QUESTIONS_KEY, buildDefaultDevQuestions);
      const next = list.map((q) =>
        q.id === questionId
          ? {
              ...q,
              status: "answered",
              admin_answer:
                cleanAnswer || "Resolvida ao vivo no Google Meet.",
              answered_by: adminId,
              answered_at: nowIso,
            }
          : q
      );
      writeDevList(DEV_QUESTIONS_KEY, next);
      return;
    }

    const { error } = await supabase
      .from("meet_questions")
      .update({
        status: "answered",
        admin_answer: cleanAnswer || "Resolvida ao vivo no Google Meet.",
        answered_by: adminId,
        answered_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", questionId);
    if (error) throw error;
  },

  async reopenMeetQuestion({ isDevPreview = false, questionId }) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_QUESTIONS_KEY, buildDefaultDevQuestions);
      const next = list.map((q) =>
        q.id === questionId ? { ...q, status: "open" } : q
      );
      writeDevList(DEV_QUESTIONS_KEY, next);
      return;
    }

    const { error } = await supabase
      .from("meet_questions")
      .update({ status: "open", updated_at: new Date().toISOString() })
      .eq("id", questionId);
    if (error) throw error;
  },

  async deleteMeetQuestion({ isDevPreview = false, questionId }) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const list = readDevList(DEV_QUESTIONS_KEY, buildDefaultDevQuestions);
      writeDevList(
        DEV_QUESTIONS_KEY,
        list.filter((q) => q.id !== questionId)
      );
      return;
    }

    const { error } = await supabase
      .from("meet_questions")
      .delete()
      .eq("id", questionId);
    if (error) throw error;
  },

  // ---------------- RESUMO DE INDICAÇÕES DO ESTUDANTE (LGPD) ----------------

  async loadMyReferralSummary({ isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      return { total_referred: 2, active_referred: 1, eligible_batches: 0 };
    }

    const { data, error } = await supabase.rpc("get_my_referral_summary");
    if (error) {
      return { total_referred: 0, active_referred: 0, eligible_batches: 0 };
    }
    const row = Array.isArray(data) ? data[0] : data;
    return {
      total_referred: Number(row?.total_referred ?? 0),
      active_referred: Number(row?.active_referred ?? 0),
      eligible_batches: Number(row?.eligible_batches ?? 0),
    };
  },
};
