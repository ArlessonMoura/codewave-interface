import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  ExternalLink,
  Flag,
  Lock,
  Mail,
  MessageCircle,
} from "lucide-react";
import { BlockIcon } from "@/components/BlockIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import {
  COURSE_META,
  getTechnologyChecklistIds,
} from "@/lib/catalogConstants";
import { resolveJourneyRank } from "@/lib/journeyDefaults";
import { toTerminalTitle } from "@/lib/terminalText";
import { cohortEngagementService } from "@/services/cohortEngagementService";

function formatShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

function isInternalUrl(url = "") {
  return String(url || "").startsWith("/");
}

export function EnrolledJourneysHud({
  journeys = [],
  allTracks = [],
  completedSet,
  onSelectJourney,
}) {
  const {
    user,
    profile,
    enrollments,
    multiAccess,
    isAdminMaster,
    isDevPreview,
  } = useAuth();

  const [cohortMessages, setCohortMessages] = useState([]);
  const [directMessages, setDirectMessages] = useState([]);
  const [expandedMsgIds, setExpandedMsgIds] = useState(() => new Set());
  const [showReadDirect, setShowReadDirect] = useState(false);

  const userId = user?.id ?? null;
  const cohortIdsKey = useMemo(() => {
    const ids = (enrollments ?? [])
      .map((e) => e.cohort_id || e.cohort?.id)
      .filter(Boolean);
    return [...new Set(ids)].sort().join(",");
  }, [enrollments]);

  useEffect(() => {
    let active = true;
    const cohortIds = cohortIdsKey ? cohortIdsKey.split(",") : [];

    Promise.all([
      cohortEngagementService
        .loadStudentMissions({ cohortIds, isDevPreview })
        .catch(() => []),
      userId
        ? cohortEngagementService
            .loadMyDirectMessages({ userId, isDevPreview })
            .catch(() => [])
        : Promise.resolve([]),
    ]).then(([missions, directs]) => {
      if (!active) return;
      setCohortMessages(Array.isArray(missions) ? missions : []);
      setDirectMessages(Array.isArray(directs) ? directs : []);
    });

    return () => {
      active = false;
    };
  }, [cohortIdsKey, userId, isDevPreview]);

  function toggleExpand(id) {
    setExpandedMsgIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleMarkDirectRead(messageId) {
    setDirectMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, is_read: true } : m))
    );
    try {
      await cohortEngagementService.markDirectMessageRead({
        messageId,
        isDevPreview,
      });
    } catch {
      // ignora erro transitório
    }
  }

  // Monta os HUDs de trilhas matriculadas (para Adm em "Ver como Estudante", mostra as trilhas publicadas)
  const hudItems = useMemo(() => {
    if (isAdminMaster) {
      return journeys.map((journey) => {
        const jTracks = allTracks.filter(
          (t) =>
            t.journeyId === journey.id || (!t.journeyId && journey.is_default)
        );
        const coreTracks = jTracks.filter((t) => !t.extra);
        const ids = coreTracks.flatMap((t) => getTechnologyChecklistIds(t));
        const total = ids.length;
        const done = completedSet
          ? ids.filter((id) => completedSet.has(id)).length
          : 0;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;

        return {
          key: journey.id,
          journey,
          cohort: null,
          enrollment: null,
          accessState: { status: "active", isBlocked: false, softLockLevel: "none" },
          techCount: jTracks.length,
          total,
          done,
          pct,
          rank: resolveJourneyRank(journey.ranks, pct),
          messages: cohortMessages.filter((m) => !m.cohort_id),
        };
      });
    }

    return (enrollments ?? []).map((enr) => {
      const cohort = enr.cohort ?? null;
      const journeyId = cohort?.journey_id ?? null;
      const journey =
        journeys.find((j) => j.id === journeyId) ||
        cohort?.journey ||
        journeys.find((j) => j.is_default) ||
        journeys[0];

      const jTracks = allTracks.filter(
        (t) =>
          (journey && t.journeyId === journey.id) ||
          (!t.journeyId && journey?.is_default)
      );
      const coreTracks = jTracks.filter((t) => !t.extra);
      const ids = coreTracks.flatMap((t) => getTechnologyChecklistIds(t));
      const total = ids.length;
      const done = completedSet
        ? ids.filter((id) => completedSet.has(id)).length
        : 0;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;

      const accessState = multiAccess?.byEnrollmentId?.[enr.id] ?? {
        status: "active",
        isBlocked: false,
        softLockLevel: "none",
      };

      const turmaMessages = cohortMessages.filter(
        (m) => m.cohort_id && m.cohort_id === (cohort?.id || enr.cohort_id)
      );

      return {
        key: enr.id,
        journey: journey || {
          id: journeyId || enr.id,
          slug: "bootcamp-full-stack",
          name: cohort?.name || "Trilha Code Wave",
          icon_name: "rocket",
          ranks: [],
        },
        cohort,
        enrollment: enr,
        accessState,
        techCount: jTracks.length,
        total,
        done,
        pct,
        rank: resolveJourneyRank(journey?.ranks, pct),
        messages: turmaMessages,
      };
    });
  }, [
    isAdminMaster,
    journeys,
    enrollments,
    allTracks,
    completedSet,
    multiAccess?.byEnrollmentId,
    cohortMessages,
  ]);

  const globalSchoolNotices = useMemo(
    () => (isAdminMaster ? [] : cohortMessages.filter((m) => !m.cohort_id)),
    [cohortMessages, isAdminMaster]
  );

  const unreadDirect = useMemo(
    () => directMessages.filter((m) => !m.is_read),
    [directMessages]
  );
  const visibleDirect = showReadDirect ? directMessages : unreadDirect;

  const studentName = profile?.full_name?.trim() || "um estudante";

  return (
    <div className="space-y-4">
      {/* 1. Mensagens Diretas do Professor para este Aluno Específico */}
      {directMessages.length > 0 && (
        <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl border-primary/50 p-0">
          <CardHeader className="flex flex-col gap-2 border-b border-primary/25 bg-primary/8 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-primary">
              <Mail className="size-4" />
              <span>MENSAGEM_DIRETA // プライベート</span>
              {unreadDirect.length > 0 && (
                <Badge
                  variant="outline"
                  className="border-primary/65 bg-primary/20 font-mono text-[10px] text-primary"
                >
                  {unreadDirect.length}{" "}
                  {unreadDirect.length === 1 ? "NOVA" : "NOVAS"}
                </Badge>
              )}
            </div>
            {directMessages.length > unreadDirect.length && (
              <button
                type="button"
                onClick={() => setShowReadDirect((v) => !v)}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-secondary"
              >
                {showReadDirect
                  ? "OCULTAR_LIDAS"
                  : `VER_HISTÓRICO (${directMessages.length})`}
              </button>
            )}
          </CardHeader>

          {visibleDirect.length > 0 && (
            <CardContent className="divide-y divide-primary/15 p-0">
              {visibleDirect.map((msg) => {
                const isAlert = msg.kind === "alert";
                const isMission = msg.kind === "mission";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-2.5 px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between ${
                      msg.is_read ? "opacity-75" : "bg-black/25"
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={
                            isAlert
                              ? "border-destructive/60 bg-destructive/15 font-mono text-[10px] text-red-200"
                              : isMission
                                ? "border-secondary/60 bg-secondary/15 font-mono text-[10px] text-secondary"
                                : "border-primary/60 bg-primary/15 font-mono text-[10px] text-primary"
                          }
                        >
                          {isAlert
                            ? "ALERTA_PESSOAL"
                            : isMission
                              ? "DESAFIO_INDIVIDUAL"
                              : "RECADO_PARA_VOCÊ"}
                        </Badge>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {formatShortDate(msg.created_at)}
                        </span>
                      </div>
                      <p className="font-mono text-sm font-bold text-foreground">
                        {msg.title}
                      </p>
                      {msg.body && (
                        <p className="text-xs leading-relaxed text-foreground/85">
                          {msg.body}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {msg.action_url &&
                        (isInternalUrl(msg.action_url) ? (
                          <Link
                            to={msg.action_url}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-secondary/45 bg-secondary/12 px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-secondary hover:bg-secondary/22"
                          >
                            {msg.action_label || "ABRIR"}
                            <ArrowRight className="size-3" />
                          </Link>
                        ) : (
                          <a
                            href={msg.action_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-secondary/45 bg-secondary/12 px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-secondary hover:bg-secondary/22"
                          >
                            {msg.action_label || "ABRIR"}
                            <ExternalLink className="size-3" />
                          </a>
                        ))}

                      {!msg.is_read && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleMarkDirectRead(msg.id)}
                          className="h-8 gap-1 border-[#c4ff00]/45 bg-[#c4ff00]/10 font-mono text-[11px] uppercase tracking-[0.12em] text-[#c4ff00] hover:bg-[#c4ff00]/20"
                        >
                          <Check className="size-3" />
                          CIENTE
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          )}
        </Card>
      )}

      {/* 2. Container Principal: MINHAS_TRILHAS (HUD de Trilhas Ativas + Mensagens por Turma) */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />

        <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#c4ff00]/90">
              <span className="ova-led size-1.5 text-[#c4ff00]" />
              <span>SYS.01 // マイ・トラック // PAINEL_DE_TRILHAS</span>
            </div>
            <CardTitle className="ova-chromatic-title ova-cursor font-mono text-2xl font-bold tracking-[0.12em] sm:text-3xl">
              MINHAS_TRILHAS
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              Acompanhe sua evolução e avisos por turma. Clique em qualquer
              trilha para abrir o circuito detalhado.
            </CardDescription>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="self-start border-secondary/45 bg-secondary/10 font-mono text-xs uppercase tracking-[0.16em] text-secondary hover:bg-secondary/20 sm:self-end"
          >
            <Link to="/trilhas">
              <Compass className="size-3.5" />
              EXPLORAR_TRILHAS
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </CardHeader>

        <div className="ova-laser-line opacity-75" aria-hidden="true" />

        <CardContent className="space-y-4 p-6">
          {/* Avisos gerais da Escola (sem turma específica) */}
          {globalSchoolNotices.length > 0 && (
            <div className="space-y-2">
              {globalSchoolNotices.map((notice) => {
                const isOpen = expandedMsgIds.has(notice.id);
                return (
                  <div
                    key={notice.id}
                    className="rounded-xl border border-primary/35 bg-primary/8 px-4 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono">
                        <Bell className="size-3.5 shrink-0 text-primary" />
                        <span className="text-[10px] uppercase tracking-[0.18em] text-primary">
                          AVISO_CODEWAVE
                        </span>
                        <span className="font-semibold text-foreground">
                          {notice.title}
                        </span>
                      </div>
                      {notice.body && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(notice.id)}
                          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary hover:underline"
                        >
                          {isOpen ? "RECOLHER" : "DETALHES"}
                          {isOpen ? (
                            <ChevronUp className="size-3" />
                          ) : (
                            <ChevronDown className="size-3" />
                          )}
                        </button>
                      )}
                    </div>
                    {isOpen && notice.body && (
                      <p className="mt-2 border-t border-primary/20 pt-2 leading-relaxed text-foreground/85">
                        {notice.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {hudItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-secondary/35 bg-black/30 p-6 text-center">
              <p className="font-mono text-sm uppercase tracking-[0.16em] text-muted-foreground">
                NENHUMA_TRILHA_VINCULADA_AINDA
              </p>
              <Button
                asChild
                size="sm"
                className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.16em]"
              >
                <Link to="/trilhas">EXPLORAR_TRILHAS_DISPONÍVEIS</Link>
              </Button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-4 ${
                hudItems.length > 1 ? "lg:grid-cols-2" : ""
              }`}
            >
              {hudItems.map(
                ({
                  key,
                  journey,
                  cohort,
                  accessState,
                  techCount,
                  total,
                  done,
                  pct,
                  rank,
                  messages,
                }) => {
                  const isBlocked = Boolean(accessState?.isBlocked);
                  const softLock = accessState?.softLockLevel;
                  const isOverdue =
                    !isBlocked &&
                    (softLock === "notice" || softLock === "warning");
                  const whatsappRegularize = `https://wa.me/${COURSE_META.whatsappNumber}?text=${encodeURIComponent(
                    `Olá! Sou ${studentName} da Code Wave e gostaria de regularizar meu acesso à trilha "${journey.name}".`
                  )}`;

                  return (
                    <div
                      key={key}
                      className={`ova-hud-frame flex flex-col justify-between gap-4 rounded-xl border p-4 transition-all ${
                        isBlocked
                          ? "border-destructive/55 bg-destructive/8"
                          : "border-secondary/35 bg-black/40 hover:border-secondary/65"
                      }`}
                    >
                      {/* Área principal clicável -> leva à visão detalhada da Trilha (/trilhas/:slug) */}
                      <Link
                        to={`/trilhas/${journey.slug}`}
                        onClick={() => onSelectJourney?.(journey.id)}
                        className="group block space-y-3 focus-visible:outline-none"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${
                                isBlocked
                                  ? "border-destructive/60 bg-destructive/15 text-destructive"
                                  : "border-secondary/50 bg-secondary/12 text-secondary group-hover:shadow-[0_0_16px_rgba(0,245,255,0.3)]"
                              }`}
                            >
                              <BlockIcon
                                iconName={journey.icon_name}
                                className="size-5"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                                {cohort && (
                                  <span className="text-secondary">
                                    {cohort.code}
                                  </span>
                                )}
                                <span>
                                  • {techCount}{" "}
                                  {techCount === 1
                                    ? "DISCIPLINA"
                                    : "DISCIPLINAS"}
                                </span>
                              </div>
                              <h3 className="truncate font-mono text-xl font-bold tracking-[0.1em] text-foreground transition-colors group-hover:text-secondary">
                                {toTerminalTitle(journey.name)}
                              </h3>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={
                                isBlocked
                                  ? "border-destructive/60 bg-destructive/15 font-mono text-[10px] text-red-200"
                                  : isOverdue
                                    ? "border-amber-400/60 bg-amber-500/15 font-mono text-[10px] text-amber-200"
                                    : "border-[#c4ff00]/60 bg-[#c4ff00]/12 font-mono text-[10px] text-[#c4ff00]"
                              }
                            >
                              {isBlocked ? (
                                <span className="inline-flex items-center gap-1">
                                  <Lock className="size-2.5" /> SUSPENSA
                                </span>
                              ) : isOverdue ? (
                                <span className="inline-flex items-center gap-1">
                                  <AlertTriangle className="size-2.5" /> ATRASO{" "}
                                  {accessState.daysOverdue}D
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="size-2.5" /> ATIVA
                                </span>
                              )}
                            </Badge>
                          </div>
                        </div>

                        {/* Estatísticas e Barra de Evolução */}
                        <div className="space-y-1.5 rounded-lg border border-secondary/20 bg-black/50 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                            <span className="inline-flex items-center gap-1.5 text-secondary">
                              <Cpu className="size-3.5" />
                              {rank.code} // {rank.title}
                            </span>
                            <span className="font-bold text-[#c4ff00]">
                              {pct}% ({done}/{total} tópicos)
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full border border-secondary/30 bg-black/80">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#ff14c8] via-[#00f5ff] to-[#c4ff00] shadow-[0_0_12px_rgba(0,245,255,0.45)] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between pt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                            <span>SINCRONIZAÇÃO</span>
                            <span className="inline-flex items-center gap-1 text-secondary group-hover:translate-x-0.5">
                              VER_CIRCUITO
                              <ArrowRight className="size-3" />
                            </span>
                          </div>
                        </div>
                      </Link>

                      {/* Aviso de bloqueio individual da trilha */}
                      {isBlocked && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/45 bg-destructive/15 px-3 py-2 text-xs text-red-100">
                          <span>
                            Acesso suspenso apenas nesta trilha. Regularize para
                            retomar.
                          </span>
                          <a
                            href={whatsappRegularize}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-red-200/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] hover:bg-white/10"
                          >
                            <MessageCircle className="size-3" />
                            REGULARIZAR
                          </a>
                        </div>
                      )}

                      {/* Mensagens / Missões específicas desta Turma dentro do HUD */}
                      {messages.length > 0 && (
                        <div className="space-y-2 border-t border-secondary/20 pt-3">
                          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-secondary/85">
                            <span>
                              MENSAGENS_DA_TURMA // ミッション ({messages.length})
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {messages.slice(0, 3).map((msg) => {
                              const isMission = msg.kind === "mission";
                              const isOpen = expandedMsgIds.has(msg.id);
                              return (
                                <div
                                  key={msg.id}
                                  className={`rounded-lg border px-3 py-2 text-xs ${
                                    isMission
                                      ? "border-secondary/35 bg-secondary/8"
                                      : "border-primary/35 bg-primary/8"
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex min-w-0 items-start gap-2">
                                      {isMission ? (
                                        <Flag className="mt-0.5 size-3.5 shrink-0 text-secondary" />
                                      ) : (
                                        <Bell className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                      )}
                                      <div className="min-w-0">
                                        <span
                                          className={`mr-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                                            isMission
                                              ? "text-secondary"
                                              : "text-primary"
                                          }`}
                                        >
                                          [{isMission ? "MISSÃO" : "AVISO"}]
                                        </span>
                                        <span className="font-medium text-foreground">
                                          {msg.title}
                                        </span>
                                      </div>
                                    </div>

                                    {(msg.body || msg.action_url) && (
                                      <button
                                        type="button"
                                        onClick={() => toggleExpand(msg.id)}
                                        className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary hover:underline"
                                      >
                                        {isOpen ? "−" : "+ VER"}
                                      </button>
                                    )}
                                  </div>

                                  {isOpen && (
                                    <div className="mt-2 space-y-2 border-t border-white/10 pt-2">
                                      {msg.body && (
                                        <p className="leading-relaxed text-foreground/85">
                                          {msg.body}
                                        </p>
                                      )}
                                      {msg.action_url &&
                                        (isInternalUrl(msg.action_url) ? (
                                          <Link
                                            to={msg.action_url}
                                            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#c4ff00] hover:underline"
                                          >
                                            {msg.action_label || "ACESSAR"}
                                            <ArrowRight className="size-3" />
                                          </Link>
                                        ) : (
                                          <a
                                            href={msg.action_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#c4ff00] hover:underline"
                                          >
                                            {msg.action_label || "ACESSAR"}
                                            <ExternalLink className="size-3" />
                                          </a>
                                        ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

EnrolledJourneysHud.propTypes = {
  journeys: PropTypes.array,
  allTracks: PropTypes.array,
  completedSet: PropTypes.instanceOf(Set),
  onSelectJourney: PropTypes.func,
};
