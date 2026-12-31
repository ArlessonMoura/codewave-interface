import { describe, expect, it } from "vitest";
import {
  formatCep,
  formatCpf,
  formatPhoneBr,
  isValidCpf,
} from "@/lib/cepLookup";
import {
  buildCohortIcs,
  buildGoogleCalendarLinks,
  calculateWeeklyHours,
  formatScheduleSummary,
  getNextClassOccurrence,
} from "@/lib/cohortSchedule";
import { extractLessonOutline } from "@/lib/lessonOutline";
import { resolveJourneyRank } from "@/lib/journeyDefaults";
import {
  getAccessStatusLabel,
  getAuditActionLabel,
  getCohortStatusLabel,
  getGuardianStatusLabel,
} from "@/lib/domainLabels";
import {
  isAllowedIframeUrl,
  normalizeEmbedUrl,
  sanitizeLessonHtml,
} from "@/lib/sanitizeHtml";
import { toTerminalTitle } from "@/lib/terminalText";
import { buildTrackSvgPrompt } from "@/lib/trackIconPrompt";
import {
  cohortEngagementService,
  formatShortDisplayName,
} from "@/services/cohortEngagementService";
import { studioService } from "@/services/studioService";
import {
  getBookmarkedLessons,
  getLastVisitedLesson,
  isLessonBookmarked,
  saveLastVisitedLesson,
  toggleBookmarkedLesson,
} from "@/services/studyStateService";
import {
  adminService,
  buildDashboardMetrics,
  formatCurrencyBrl,
  generateSecureInviteCode,
} from "@/services/adminService";
import {
  calculateAge,
  evaluateAccessState,
  evaluateMultiEnrollmentAccess,
  isMinorFromBirthDate,
} from "@/services/profileService";

function isoDaysAgo(days) {
  const now = new Date();
  const localTarget = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - days
  );
  const y = localTarget.getFullYear();
  const m = String(localTarget.getMonth() + 1).padStart(2, "0");
  const d = String(localTarget.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

describe("Regras de Acesso, Inadimplência e Módulo Especial (BR-015, BR-021)", () => {
  it("libera acesso irrestrito para Adm Master", () => {
    const state = evaluateAccessState({ enrollment: null, isAdmin: true });
    expect(state.isBlocked).toBe(false);
    expect(state.canAccessExtra).toBe(true);
    expect(state.status).toBe("active");
  });

  it("aplica aviso discreto (dias 1..7) e alerta regressivo (dias 8..10) antes do bloqueio", () => {
    const notice = evaluateAccessState({
      enrollment: {
        access_status: "active",
        next_due_date: isoDaysAgo(4),
      },
    });
    expect(notice.isBlocked).toBe(false);
    expect(notice.status).toBe("grace_period");
    expect(notice.softLockLevel).toBe("notice");

    const warning = evaluateAccessState({
      enrollment: {
        access_status: "active",
        next_due_date: isoDaysAgo(9),
      },
    });
    expect(warning.isBlocked).toBe(false);
    expect(warning.status).toBe("grace_period");
    expect(warning.softLockLevel).toBe("warning");
    expect(warning.daysRemainingBeforeBlock).toBe(1);
  });

  it("bloqueia automaticamente a partir do 11º dia de atraso", () => {
    const blocked = evaluateAccessState({
      enrollment: {
        access_status: "active",
        next_due_date: isoDaysAgo(11),
      },
    });
    expect(blocked.isBlocked).toBe(true);
    expect(blocked.status).toBe("blocked_overdue");
  });

  it("respeita liberação manual soberana (manual_access_override) pelo Adm Master", () => {
    const overridden = evaluateAccessState({
      enrollment: {
        access_status: "blocked_overdue",
        manual_access_override: true,
        next_due_date: isoDaysAgo(30),
      },
    });
    expect(overridden.isBlocked).toBe(false);
    expect(overridden.status).toBe("active");
  });

  it("controla acesso pós-conclusão (+1 ano) e trava do Módulo Especial (BR-015)", () => {
    const activeAlumni = evaluateAccessState({
      enrollment: {
        access_status: "alumni_active",
        completed_main_bootcamp: true,
        has_extra_module: false,
        platform_access_until: new Date(
          Date.now() + 90 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    });
    expect(activeAlumni.isBlocked).toBe(false);
    expect(activeAlumni.canAccessExtra).toBe(false);
    expect(activeAlumni.canRequestExtra).toBe(true);

    const extraUnlocked = evaluateAccessState({
      enrollment: {
        access_status: "alumni_active",
        completed_main_bootcamp: true,
        has_extra_module: true,
        platform_access_until: new Date(
          Date.now() + 90 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    });
    expect(extraUnlocked.canAccessExtra).toBe(true);
    expect(extraUnlocked.canRequestExtra).toBe(false);

    const expiredAlumni = evaluateAccessState({
      enrollment: {
        access_status: "alumni_active",
        completed_main_bootcamp: true,
        has_extra_module: true,
        platform_access_until: new Date(
          Date.now() - 2 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    });
    expect(expiredAlumni.isBlocked).toBe(true);
    expect(expiredAlumni.status).toBe("expired_post_grad");
  });
});

describe("Onboarding, Idade/Menor (< 18) e Validação de CPF/Máscaras (BR-019, BR-020)", () => {
  it("calcula corretamente maioridade e menoridade", () => {
    const yearNow = new Date().getFullYear();
    expect(isMinorFromBirthDate(`${yearNow - 15}-06-15`)).toBe(true);
    expect(isMinorFromBirthDate(`${yearNow - 22}-01-10`)).toBe(false);
    expect(calculateAge("invalida")).toBeNull();
  });

  it("formata CEP, celular e CPF e valida dígitos verificadores do CPF", () => {
    expect(formatCep("50010000")).toBe("50010-000");
    expect(formatPhoneBr("81998909050")).toBe("(81) 99890-9050");
    expect(formatCpf("52998224725")).toBe("529.982.247-25");

    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("111.111.111-11")).toBe(false);
    expect(isValidCpf("529.982.247-00")).toBe(false);
    expect(isValidCpf("123")).toBe(false);
  });
});

describe("Sanitização HTML/XSS e Whitelist de Iframes (BR-025, RNF-013)", () => {
  it("remove scripts, event handlers inline, style e tags perigosas", () => {
    const dirty =
      '<h1>Aula</h1><script>alert(1)</script><img src="https://ok.com/a.png" onerror="alert(2)" /><a href="javascript:alert(3)">Link</a><p onclick="evil()">Texto</p>';
    const clean = sanitizeLessonHtml(dirty);

    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<h1>Aula</h1>");
    expect(clean).toContain("<p>Texto</p>");
  });

  it("bloqueia iframes fora da whitelist e protege iframes confiáveis com sandbox", () => {
    expect(isAllowedIframeUrl("https://evil.example.com/embed")).toBe(false);
    expect(isAllowedIframeUrl("http://www.youtube.com/embed/abc")).toBe(false);
    expect(isAllowedIframeUrl("https://www.youtube-nocookie.com/embed/abc")).toBe(
      true
    );

    expect(normalizeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
    expect(normalizeEmbedUrl("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789"
    );
    expect(normalizeEmbedUrl("https://site-malicioso.biz/video")).toBeNull();

    const mixedHtml =
      '<iframe src="https://evil.com/x"></iframe><iframe src="https://www.youtube-nocookie.com/embed/abc123"></iframe>';
    const clean = sanitizeLessonHtml(mixedHtml);
    expect(clean).not.toContain("evil.com");
    expect(clean).toContain("youtube-nocookie.com/embed/abc123");
    expect(clean).toContain('sandbox="allow-scripts');
  });

  it("adiciona rel=noopener noreferrer em links externos", () => {
    const clean = sanitizeLessonHtml('<a href="https://developer.mozilla.org">MDN</a>');
    expect(clean).toContain('rel="noopener noreferrer"');
    expect(clean).toContain('target="_blank"');
  });
});

describe("BI Adm Master, Descontos 100% Manuais e Exclusão Segura (BR-022, BR-023, RNF-015)", () => {
  it("exclui perfis admin_master das métricas de alunos e inadimplência", () => {
    const metrics = buildDashboardMetrics({
      cohorts: [
        {
          id: "c1",
          code: "T01",
          name: "Turma 01",
          max_students: 30,
          status: "active",
          deleted_at: null,
        },
      ],
      students: [
        {
          id: "adm-1",
          role: "admin_master",
          full_name: "Adm Master",
          cohort_id: null,
          enrollment_status: "active",
          net_monthly_cents: 17000,
          applied_discount_cents: 0,
          paid_current_month: false,
          computedAccess: { status: "active", isBlocked: false, softLockLevel: "none" },
          referral_alert: "ok",
          deleted_at: null,
        },
        {
          id: "stu-1",
          role: "student",
          full_name: "Aluno Elegível",
          cohort_id: "c1",
          enrollment_status: "active",
          net_monthly_cents: 17000,
          applied_discount_cents: 0,
          active_referred_count: 2,
          paid_current_month: true,
          computedAccess: { status: "active", isBlocked: false, softLockLevel: "none" },
          referral_alert: "eligible_needs_apply",
          progress_pct: 85,
          days_since_activity: 2,
          deleted_at: null,
        },
      ],
    });

    expect(metrics.totalStudents).toBe(1);
    expect(metrics.overdueAmountCents).toBe(0);
    expect(metrics.expectedMrrCents).toBe(17000);
    expect(metrics.realizedMrrCents).toBe(17000);
    expect(metrics.actionQueue.some((a) => a.category === "INDICAÇÃO")).toBe(true);
  });

  it("gera chaves de convite seguras de 10 caracteres maiúsculos e formata BRL", () => {
    const code = generateSecureInviteCode();
    expect(code).toMatch(/^[A-Z0-9]{10}$/);
    expect(formatCurrencyBrl(17000)).toContain("170,00");
  });

  it("bloqueia exclusão definitiva sem confirmação digitada (RNF-015)", async () => {
    await expect(
      adminService.hardDeleteStudent({
        isDevPreview: true,
        student: { id: "stu-x", email: "aluno@teste.com" },
        confirmationText: "errado",
        reason: "teste",
      })
    ).rejects.toThrow("CONFIRMAÇÃO_INVÁLIDA");
  });
});

describe("Rótulos pt-BR e Gerador de Prompt SVG", () => {
  it("traduz estados técnicos para rótulos claros em pt-BR", () => {
    expect(getAccessStatusLabel("blocked_overdue")).toContain("inadimplência");
    expect(getGuardianStatusLabel("pending")).toBe("Pendente");
    expect(getCohortStatusLabel("active")).toBe("Em andamento");
    expect(getAuditActionLabel("hard_delete")).toBe("Exclusão definitiva");
  });

  it("gera prompt técnico de alta precisão interpolando a tecnologia sem forçar cor pelo bloco", () => {
    const prompt = buildTrackSvgPrompt({ name: "Docker", block: "Back-end" });
    expect(prompt).toContain("Docker");
    expect(prompt).toContain('viewBox="0 0 128 128"');
    expect(prompt).toContain("simpleicons.org/?q=Docker");
    expect(prompt).toContain("NUNCA tente desenhar de memória/olhômetro");
    expect(prompt).not.toContain('bloco "Back-end"');
  });
});

describe("Grade Flexível de Turmas, Cálculo Automático de Horas e Google Calendar", () => {
  it("calcula automaticamente horas/semana inclusive com horários diferentes por dia", () => {
    const sameHours = [
      { day: "TUE", start: "19:00", end: "21:00" },
      { day: "THU", start: "19:00", end: "21:00" },
    ];
    expect(calculateWeeklyHours(sameHours)).toBe(4);
    expect(formatScheduleSummary(sameHours)).toBe("Ter e Qui (19:00–21:00)");

    const mixedHours = [
      { day: "TUE", start: "19:00", end: "21:00" },
      { day: "SAT", start: "09:00", end: "12:30" },
    ];
    expect(calculateWeeklyHours(mixedHours)).toBe(5.5);
    expect(formatScheduleSummary(mixedHours)).toBe(
      "Ter (19:00–21:00) • Sáb (09:00–12:30)"
    );
  });

  it("gera links recorrentes do Google Calendar (1 para horários iguais, N para horários distintos) e arquivo .ics válido", () => {
    const cohort = {
      id: "c-01",
      code: "T03-NEON",
      name: "Turma 03",
      starts_at: "2026-03-02",
      min_duration_months: 10,
      timezone: "America/Sao_Paulo",
      meeting_url: "https://meet.google.com/abc-defg-hij",
      class_schedule: [
        { day: "TUE", start: "19:00", end: "21:00" },
        { day: "THU", start: "19:00", end: "21:00" },
        { day: "SAT", start: "09:00", end: "12:00" },
      ],
    };

    const links = buildGoogleCalendarLinks(cohort);
    expect(links).toHaveLength(2);
    expect(links[0].url).toContain("calendar.google.com/calendar/render");
    expect(links[0].url).toContain("BYDAY%3DTU%2CTH");
    expect(links[1].url).toContain("BYDAY%3DSA");

    const ics = buildCohortIcs(cohort);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=TU,TH");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=SA");
    expect(ics).toContain("https://meet.google.com/abc-defg-hij");
    expect(ics).toContain("END:VCALENDAR");
  });

  it("executa ciclo completo de Soft Delete, Restauração e Hard Delete (com confirmação) em turmas", async () => {
    const cohorts = await adminService.loadCohorts({ isDevPreview: true });
    const target = cohorts[0];

    await adminService.deleteCohort({ isDevPreview: true, cohort: target });
    const afterArchive = await adminService.loadCohorts({ isDevPreview: true });
    expect(afterArchive.find((c) => c.id === target.id)?.deleted_at).toBeTruthy();

    await adminService.restoreCohort({ isDevPreview: true, cohort: target });
    const afterRestore = await adminService.loadCohorts({ isDevPreview: true });
    expect(afterRestore.find((c) => c.id === target.id)?.deleted_at).toBeNull();

    await expect(
      adminService.hardDeleteCohort({
        isDevPreview: true,
        cohort: target,
        confirmationText: "errado",
      })
    ).rejects.toThrow("CONFIRMAÇÃO_INVÁLIDA");

    await adminService.hardDeleteCohort({
      isDevPreview: true,
      cohort: target,
      confirmationText: target.code,
    });
    const afterHardDelete = await adminService.loadCohorts({ isDevPreview: true });
    expect(afterHardDelete.find((c) => c.id === target.id)).toBeUndefined();
  });

  it("executa ciclo completo de blocos dinâmicos (criar, renomear sincronizando trilhas, reordenar e arquivar vazio)", async () => {
    const { blocks: initialBlocks, tree: initialTree } =
      await studioService.loadTree({ isDevPreview: true });

    const { blocks: withCloud, created } = await studioService.createBlock(
      initialBlocks,
      {
        name: "DevOps & Cloud",
        label: "DevOps & Cloud",
        iconName: "cloud",
        isExtra: false,
      },
      { isDevPreview: true }
    );
    expect(created.slug).toBe("devops-cloud");
    expect(created.icon_name).toBe("cloud");

    // Cria trilha no novo bloco e renomeia o bloco (sincroniza a trilha)
    const { tree: withDocker } = await studioService.createTrack(
      initialTree,
      { name: "Docker", blockId: created.id, blocks: withCloud },
      { isDevPreview: true }
    );
    const { blocks: renamedBlocks, tree: syncedTree } =
      await studioService.updateBlock(
        withCloud,
        withDocker,
        created.id,
        {
          name: "Infra & Cloud",
          label: "Infra & Cloud",
          iconName: "rocket",
          isExtra: true,
        },
        { isDevPreview: true }
      );
    const dockerTrack = syncedTree.find((t) => t.name === "Docker");
    expect(dockerTrack?.block).toBe("Infra & Cloud");
    expect(dockerTrack?.categoryLabel).toBe("Infra & Cloud");
    expect(dockerTrack?.extra).toBe(true);

    // Não permite arquivar bloco que ainda possui trilha
    await expect(
      studioService.deleteBlock(renamedBlocks, syncedTree, created.id, {
        isDevPreview: true,
      })
    ).rejects.toThrow("BLOCO_COM_TRILHAS");

    // Reordena bloco para cima
    const reordered = await studioService.reorderBlock(
      renamedBlocks,
      created.id,
      "up",
      { isDevPreview: true }
    );
    expect(reordered[reordered.length - 2].id).toBe(created.id);

    // Após arquivar a trilha, permite arquivar o bloco vazio
    const treeWithoutDocker = await studioService.deleteTrack(
      syncedTree,
      dockerTrack.id,
      { isDevPreview: true }
    );
    const afterDelete = await studioService.deleteBlock(
      reordered,
      treeWithoutDocker,
      created.id,
      { isDevPreview: true }
    );
    expect(afterDelete.find((b) => b.id === created.id)).toBeUndefined();
  });

  it("calcula próxima aula ao vivo, estado AO VIVO, índice automático da aula e estado de revisão/continuar", () => {
    const schedule = [
      { day: "TUE", start: "19:00", end: "21:00" },
      { day: "THU", start: "19:00", end: "21:00" },
    ];

    // Terça-feira 19:30 -> aula acontecendo agora
    const tuesdayLive = new Date(2026, 0, 13, 19, 30, 0); // 13/01/2026 é terça
    const liveOcc = getNextClassOccurrence(schedule, tuesdayLive);
    expect(liveOcc?.isToday).toBe(true);
    expect(liveOcc?.isLiveNow).toBe(true);
    expect(liveOcc?.dateLabel).toBe("Hoje");

    // Terça-feira 21:30 -> já acabou hoje, aponta para Quinta
    const tuesdayAfter = new Date(2026, 0, 13, 21, 30, 0);
    const nextOcc = getNextClassOccurrence(schedule, tuesdayAfter);
    expect(nextOcc?.day).toBe("THU");
    expect(nextOcc?.isLiveNow).toBe(false);

    // Índice automático da aula (H2/H3 com âncoras)
    const { htmlWithAnchors, headings } = extractLessonOutline(
      "<h1>Título</h1><h2>Configuração Inicial</h2><p>Texto</p><h3>Variáveis de ambiente</h3>"
    );
    expect(headings).toHaveLength(2);
    expect(headings[0]).toMatchObject({ level: 2, text: "Configuração Inicial" });
    expect(headings[1]).toMatchObject({ level: 3, text: "Variáveis de ambiente" });
    expect(htmlWithAnchors).toContain(`id="${headings[0].id}"`);

    // Continuar de onde parei + Favoritos (Marcar para revisar)
    saveLastVisitedLesson("u-top3", {
      trackSlug: "nodejs",
      trackName: "Node.js",
      lessonSlug: "mod-jwt",
      lessonTitle: "Autenticação JWT",
      moduleTitle: "Segurança",
    });
    expect(getLastVisitedLesson("u-top3")?.lessonTitle).toBe("Autenticação JWT");

    const toggledOn = toggleBookmarkedLesson("u-top3", {
      trackSlug: "nodejs",
      trackName: "Node.js",
      lessonSlug: "mod-jwt",
      lessonTitle: "Autenticação JWT",
    });
    expect(toggledOn.bookmarked).toBe(true);
    expect(isLessonBookmarked("u-top3", "nodejs", "mod-jwt")).toBe(true);
    expect(getBookmarkedLessons("u-top3")).toHaveLength(1);

    const toggledOff = toggleBookmarkedLesson("u-top3", {
      trackSlug: "nodejs",
      lessonSlug: "mod-jwt",
    });
    expect(toggledOff.bookmarked).toBe(false);
    expect(getBookmarkedLessons("u-top3")).toHaveLength(0);
  });

  it("executa ciclo de Missão da Semana, Mural de Avisos, Fila de Dúvidas do Meet (+1 votos e ordenação) e Indicações", async () => {
    expect(formatShortDisplayName("Ana Clara Silva", "ana@teste.com")).toBe(
      "Ana S."
    );

    // Missão da Semana
    const createdMission = await cohortEngagementService.saveMission({
      isDevPreview: true,
      userId: "adm-1",
      mission: {
        cohort_id: "dev-cohort-1",
        kind: "mission",
        title: "Missão Teste PR #1",
        body: "Abrir PR com lint passando.",
        action_label: "Ver Express",
        action_url: "/trilha/express",
      },
    });
    const studentMissions = await cohortEngagementService.loadStudentMissions({
      cohortId: "dev-cohort-1",
      isDevPreview: true,
    });
    expect(studentMissions.some((m) => m.id === createdMission.id)).toBe(true);

    await cohortEngagementService.toggleMissionActive({
      isDevPreview: true,
      missionId: createdMission.id,
      isActive: false,
    });
    const afterHide = await cohortEngagementService.loadStudentMissions({
      cohortId: "dev-cohort-1",
      isDevPreview: true,
    });
    expect(afterHide.some((m) => m.id === createdMission.id)).toBe(false);

    await cohortEngagementService.deleteMission({
      isDevPreview: true,
      missionId: createdMission.id,
    });

    // Fila de Dúvidas para o Meet + votos + resposta
    const createdQ = await cohortEngagementService.createMeetQuestion({
      isDevPreview: true,
      userId: "stu-1",
      authorDisplayName: "João P.",
      cohortId: "dev-cohort-1",
      trackSlug: "react",
      title: "Dúvida sobre useEffect cleanup",
      details: "Quando o cleanup roda?",
      codeSnippet: "useEffect(() => () => {}, []);",
    });
    expect(createdQ.voteCount).toBe(1);

    await cohortEngagementService.toggleQuestionVote({
      isDevPreview: true,
      questionId: createdQ.id,
      userId: "stu-2",
      currentlyVoted: false,
    });
    await cohortEngagementService.toggleQuestionVote({
      isDevPreview: true,
      questionId: createdQ.id,
      userId: "stu-3",
      currentlyVoted: false,
    });

    const queue = await cohortEngagementService.loadMeetQuestions({
      cohortId: "dev-cohort-1",
      userId: "stu-1",
      isAdmin: true,
      isDevPreview: true,
    });
    // Com 3 votos, deve estar no topo da fila aberta
    expect(queue[0].id).toBe(createdQ.id);
    expect(queue[0].voteCount).toBe(3);

    await cohortEngagementService.answerMeetQuestion({
      isDevPreview: true,
      questionId: createdQ.id,
      adminId: "adm-1",
      answer: "Roda ao desmontar ou antes da próxima execução do efeito.",
    });
    const afterAnswer = await cohortEngagementService.loadMeetQuestions({
      cohortId: "dev-cohort-1",
      userId: "stu-1",
      isAdmin: true,
      isDevPreview: true,
    });
    const answered = afterAnswer.find((q) => q.id === createdQ.id);
    expect(answered?.status).toBe("answered");
    expect(answered?.admin_answer).toContain("desmontar");

    await cohortEngagementService.deleteMeetQuestion({
      isDevPreview: true,
      questionId: createdQ.id,
    });

    const refSummary = await cohortEngagementService.loadMyReferralSummary({
      isDevPreview: true,
    });
    expect(refSummary).toHaveProperty("active_referred");
    expect(refSummary).toHaveProperty("eligible_batches");
  });

  it("gerencia múltiplas Jornadas, patentes customizadas, edição/ordenação de módulos e proteção da última jornada", async () => {
    const customRanks = [
      { minPct: 0, code: "IA.01", title: "INICIANTE_IA", hint: "Primeiros prompts" },
      { minPct: 50, code: "IA.02", title: "ENGENHEIRO_AGENTES", hint: "Orquestração ativa" },
      { minPct: 100, code: "IA.03", title: "ARQUITETO_IA", hint: "Jornada concluída" },
    ];
    expect(resolveJourneyRank(customRanks, 60).title).toBe("ENGENHEIRO_AGENTES");
    expect(resolveJourneyRank(customRanks, 100).code).toBe("IA.03");

    const { journeys: initialJourneys, tree: initialTree } =
      await studioService.loadTree({ isDevPreview: true });

    // Protege contra excluir a única jornada ativa
    if (initialJourneys.length === 1) {
      await expect(
        studioService.deleteJourney(initialJourneys, initialJourneys[0].id, {
          isDevPreview: true,
        })
      ).rejects.toThrow("ÚLTIMA_JORNADA_ATIVA");
    }

    // Cria nova Jornada IA com patentes customizadas
    const { journeys: withIa, created: iaJourney } =
      await studioService.createJourney(
        initialJourneys,
        {
          name: "Jornada IA Aplicada",
          subtitle: "Agentes e automações",
          ranks: customRanks,
          status: "published",
        },
        { isDevPreview: true }
      );
    expect(iaJourney.slug).toBe("jornada-ia-aplicada");
    expect(iaJourney.ranks).toHaveLength(3);

    // Atualiza nome e descrição da jornada
    const updatedJourneys = await studioService.updateJourney(
      withIa,
      iaJourney.id,
      {
        name: "Jornada IA & Agentes",
        subtitle: "Do prompt à produção",
        ranks: customRanks,
        status: "published",
      },
      { isDevPreview: true }
    );
    expect(
      updatedJourneys.find((j) => j.id === iaJourney.id)?.name
    ).toBe("Jornada IA & Agentes");

    // Edita módulo existente na primeira trilha (título, projeto e projeto em grupo)
    const firstTrack = initialTree[0];
    const firstMod = firstTrack.modules[0];
    const afterModUpdate = await studioService.updateModule(
      initialTree,
      firstTrack.id,
      firstMod.id,
      {
        title: `${firstMod.title} [Editado]`,
        meta: "Semana 1",
        tag: "Core",
        desc: "Descrição atualizada",
        project: "Entregar PR #1 no GitHub",
        isGroupProject: true,
      },
      { isDevPreview: true }
    );
    const updatedMod = afterModUpdate
      .find((t) => t.id === firstTrack.id)
      ?.modules.find((m) => m.id === firstMod.id);
    expect(updatedMod?.project).toBe("Entregar PR #1 no GitHub");
    expect(updatedMod?.isGroupProject).toBe(true);

    // Arquiva a nova jornada criada
    const afterDelete = await studioService.deleteJourney(
      updatedJourneys,
      iaJourney.id,
      { isDevPreview: true }
    );
    expect(afterDelete.find((j) => j.id === iaJourney.id)).toBeUndefined();
  });

  it("aplica bloqueio individual multi-trilha, formata títulos terminal, cria pacotes consolidados e envia mensagens diretas", async () => {
    expect(toTerminalTitle("Trilha Neon")).toBe("TRILHA_NEON");
    expect(toTerminalTitle("HTML & CSS")).toBe("HTML_E_CSS");
    expect(toTerminalTitle("Node.js")).toBe("NODE.JS");

    const multi = evaluateMultiEnrollmentAccess({
      isAdmin: false,
      enrollments: [
        {
          id: "enr-neon",
          access_status: "blocked_overdue",
          manual_access_override: false,
          next_due_date: "2025-01-01",
          cohort: {
            id: "coh-neon",
            journey_id: "jrn-neon",
            name: "T01 Neon",
            journey: { id: "jrn-neon", name: "Trilha Neon" },
          },
        },
        {
          id: "enr-roughnecks",
          access_status: "active",
          manual_access_override: false,
          next_due_date: null,
          cohort: {
            id: "coh-c",
            journey_id: "jrn-roughnecks",
            name: "T01 Roughnecks",
            journey: { id: "jrn-roughnecks", name: "Trilha Roughnecks" },
          },
        },
      ],
    });

    expect(multi.allBlocked).toBe(false);
    expect(multi.byJourneyId["jrn-neon"].accessState.isBlocked).toBe(true);
    expect(multi.byJourneyId["jrn-roughnecks"].accessState.isBlocked).toBe(false);
    expect(multi.activeEnrollments).toHaveLength(1);
    expect(multi.blockedEnrollments).toHaveLength(1);

    const allBlocked = evaluateMultiEnrollmentAccess({
      isAdmin: false,
      enrollments: [
        {
          id: "enr-1",
          access_status: "blocked_manual",
          cohort: { id: "c1", journey_id: "j1" },
        },
      ],
    });
    expect(allBlocked.allBlocked).toBe(true);

    const sent = await cohortEngagementService.sendStudentMessage({
      isDevPreview: true,
      adminId: "adm-1",
      userId: "stu-direct-test",
      cohortId: "dev-cohort-1",
      kind: "alert",
      title: "Revisar exercício de ponteiros",
      body: "Enviei comentários no seu PR.",
    });
    expect(sent.is_read).toBe(false);

    const inbox = await cohortEngagementService.loadMyDirectMessages({
      userId: "stu-direct-test",
      isDevPreview: true,
    });
    expect(inbox.some((m) => m.id === sent.id)).toBe(true);

    await cohortEngagementService.markDirectMessageRead({
      messageId: sent.id,
      isDevPreview: true,
    });
    const inboxAfterRead = await cohortEngagementService.loadMyDirectMessages({
      userId: "stu-direct-test",
      isDevPreview: true,
    });
    expect(inboxAfterRead.find((m) => m.id === sent.id)?.is_read).toBe(true);

    await cohortEngagementService.deleteStudentMessage({
      messageId: sent.id,
      isDevPreview: true,
    });
  });
});
