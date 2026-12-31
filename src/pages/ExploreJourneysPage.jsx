import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  MessageCircle,
  Sparkles,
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
import { useActiveJourney } from "@/hooks/useActiveJourney";
import {
  COURSE_META,
  getTechnologyChecklistIds,
} from "@/lib/catalogConstants";
import { resolveJourneyRank } from "@/lib/journeyDefaults";
import { toTerminalTitle } from "@/lib/terminalText";
import { contentService } from "@/services/contentService";
import {
  getCompletedTopicIds,
  loadUserCompletedTopicIds,
} from "@/services/progressService";

function formatBrl(cents = 0) {
  return (Number(cents || 0) / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function ExploreJourneysPage() {
  const {
    user,
    profile,
    isAdminMaster,
    isDevPreview,
    getJourneyAccess,
  } = useAuth();
  const { journeys, setActiveJourneyId } = useActiveJourney();
  const [allTracks, setAllTracks] = useState([]);
  const [completedIds, setCompletedIds] = useState(getCompletedTopicIds);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    contentService
      .fetchTracks({
        includeDrafts: isAdminMaster,
        isDevPreview,
      })
      .then(({ tracks }) => {
        if (active) {
          setAllTracks(Array.isArray(tracks) ? tracks : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdminMaster, isDevPreview]);

  useEffect(() => {
    let active = true;
    loadUserCompletedTopicIds(user?.id).then((ids) => {
      if (active) setCompletedIds(ids);
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const journeyCards = useMemo(() => {
    return journeys.map((journey) => {
      const access = getJourneyAccess(journey.id);
      const journeyTracks = allTracks.filter(
        (t) => t.journeyId === journey.id || (!t.journeyId && journey.is_default)
      );
      const coreTracks = journeyTracks.filter((t) => !t.extra);
      const allCoreIds = coreTracks.flatMap((t) => getTechnologyChecklistIds(t));
      const totalTopics = allCoreIds.length;
      const doneTopics = allCoreIds.filter((id) => completedSet.has(id)).length;
      const pct =
        totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;
      const rank = resolveJourneyRank(journey.ranks, pct);

      return {
        journey,
        access,
        techCount: journeyTracks.length,
        techPreview: journeyTracks.slice(0, 6),
        totalTopics,
        doneTopics,
        pct,
        rank,
      };
    });
  }, [journeys, allTracks, completedSet, getJourneyAccess]);

  const enrolledCards = journeyCards.filter((c) => c.access.isEnrolled);
  const availableCards = journeyCards.filter((c) => !c.access.isEnrolled);

  const studentName = profile?.full_name?.trim() || "um estudante";

  function buildRequestUrl(journeyName, isBlocked) {
    const msg = isBlocked
      ? `Olá! Sou ${studentName} da Code Wave e gostaria de regularizar meu acesso à trilha "${journeyName}".`
      : `Olá! Sou ${studentName} (já aluno da Code Wave) e tenho interesse em me matricular na trilha "${journeyName}".`;
    return `https://wa.me/${COURSE_META.whatsappNumber}?text=${encodeURIComponent(
      msg
    )}`;
  }

  return (
    <div className="space-y-6">
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
              <span className="ova-led size-1.5 text-secondary" />
              <span>SYS.TRILHAS // トラック・ディレクトリ</span>
            </div>
            <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
              EXPLORAR_TRILHAS
            </CardTitle>
            <CardDescription className="max-w-2xl text-sm text-foreground/80">
              Todas as trilhas de formação da escola <strong>Code Wave</strong>.
              Acesse o circuito completo das trilhas em que você está
              matriculado ou solicite novas especializações.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <Badge
              variant="outline"
              className="border-[#c4ff00]/55 bg-[#c4ff00]/12 text-[#c4ff00]"
            >
              {enrolledCards.length}{" "}
              {enrolledCards.length === 1 ? "MATRICULADA" : "MATRICULADAS"}
            </Badge>
            <Badge
              variant="outline"
              className="border-secondary/45 bg-secondary/10 text-secondary"
            >
              {journeys.length} {journeys.length === 1 ? "TRILHA" : "TRILHAS"}{" "}
              NO CATÁLOGO
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {loading ? (
        <Card className="ova-glass-panel rounded-2xl p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-secondary">
            CARREGANDO_TRILHAS_CODEWAVE...
          </p>
        </Card>
      ) : (
        <>
          {/* Seção 1: Trilhas Matriculadas / Ativas */}
          {enrolledCards.length > 0 && (
            <section className="space-y-3" aria-label="Suas trilhas matriculadas">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#c4ff00]">
                <span className="ova-led size-1.5 text-[#c4ff00]" />
                <span>SUAS_TRILHAS_MATRICULADAS // マイ・トラック</span>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {enrolledCards.map(
                  ({
                    journey,
                    access,
                    techCount,
                    techPreview,
                    totalTopics,
                    doneTopics,
                    pct,
                    rank,
                  }) => {
                    const isBlocked = access.isBlocked;
                    const softLock = access.accessState?.softLockLevel;
                    const hasOverdueNotice =
                      !isBlocked &&
                      (softLock === "notice" || softLock === "warning");

                    return (
                      <Card
                        key={journey.id}
                        className={`ova-glass-panel ova-hud-frame flex flex-col justify-between overflow-hidden rounded-2xl p-0 ${
                          isBlocked
                            ? "border-destructive/55"
                            : "border-secondary/45"
                        }`}
                      >
                        <div className="space-y-4 p-6">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div
                                className={`flex size-12 shrink-0 items-center justify-center rounded-xl border ${
                                  isBlocked
                                    ? "border-destructive/55 bg-destructive/15 text-destructive"
                                    : "border-secondary/50 bg-secondary/12 text-secondary"
                                }`}
                              >
                                <BlockIcon
                                  iconName={journey.icon_name}
                                  className="size-6"
                                />
                              </div>
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <Badge
                                    variant="outline"
                                    className="border-primary/45 bg-primary/12 font-mono text-[10px] uppercase tracking-[0.16em] text-primary"
                                  >
                                    {journey.badge_label || "TRILHA"}
                                  </Badge>
                                  {journey.level_label && (
                                    <Badge
                                      variant="outline"
                                      className="border-secondary/35 bg-black/40 font-mono text-[10px] text-secondary"
                                    >
                                      {journey.level_label}
                                    </Badge>
                                  )}
                                </div>
                                <h2 className="font-mono text-2xl font-bold tracking-[0.1em] text-foreground">
                                  {toTerminalTitle(journey.name)}
                                </h2>
                                {journey.subtitle && (
                                  <p className="text-xs text-muted-foreground">
                                    {journey.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>

                            <Badge
                              variant="outline"
                              className={
                                isBlocked
                                  ? "shrink-0 border-destructive/60 bg-destructive/15 font-mono text-[11px] text-red-200"
                                  : hasOverdueNotice
                                    ? "shrink-0 border-amber-400/60 bg-amber-500/15 font-mono text-[11px] text-amber-200"
                                    : "shrink-0 border-[#c4ff00]/60 bg-[#c4ff00]/15 font-mono text-[11px] text-[#c4ff00]"
                              }
                            >
                              {isBlocked ? (
                                <span className="inline-flex items-center gap-1">
                                  <Lock className="size-3" /> SUSPENSA
                                </span>
                              ) : hasOverdueNotice ? (
                                <span className="inline-flex items-center gap-1">
                                  <AlertTriangle className="size-3" /> ATRASO{" "}
                                  {access.accessState.daysOverdue}D
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="size-3" /> ATIVA
                                </span>
                              )}
                            </Badge>
                          </div>

                          {journey.description && (
                            <p className="text-sm leading-relaxed text-foreground/80">
                              {journey.description}
                            </p>
                          )}

                          {/* Barra de Evolução + Patente */}
                          <div className="space-y-2 rounded-xl border border-secondary/25 bg-black/45 p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                              <span className="inline-flex items-center gap-1.5 text-secondary">
                                <Cpu className="size-3.5" />
                                {rank.code} // {rank.title}
                              </span>
                              <span className="font-bold text-[#c4ff00]">
                                {pct}% ({doneTopics}/{totalTopics} tópicos)
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full border border-secondary/30 bg-black/75">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#ff14c8] via-[#00f5ff] to-[#c4ff00] transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                              <span>
                                {techCount}{" "}
                                {techCount === 1
                                  ? "disciplina"
                                  : "disciplinas"}
                              </span>
                              {access.cohort && (
                                <span className="text-secondary/90">
                                  Turma: {access.cohort.code}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Mini ícones das tecnologias da trilha */}
                          {techPreview.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {techPreview.map((t) => (
                                <span
                                  key={t.slug}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-secondary/20 bg-black/40 px-2 py-1 font-mono text-[11px] text-foreground/85"
                                >
                                  {t.img ? (
                                    <img
                                      src={t.img}
                                      alt=""
                                      className="size-3.5 object-contain"
                                    />
                                  ) : (
                                    <Layers className="size-3 text-secondary" />
                                  )}
                                  {t.name}
                                </span>
                              ))}
                              {techCount > techPreview.length && (
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  +{techCount - techPreview.length}
                                </span>
                              )}
                            </div>
                          )}

                          {isBlocked && (
                            <div className="rounded-lg border border-destructive/45 bg-destructive/12 px-3 py-2 text-xs text-red-100">
                              {access.accessState?.blockReason ||
                                "Acesso suspenso apenas nesta trilha. Regularize para retomar."}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-secondary/20 bg-black/35 px-6 py-3.5">
                          {isBlocked ? (
                            <a
                              href={buildRequestUrl(journey.name, true)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ova-btn-cyber inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg px-4 font-mono text-xs font-bold uppercase tracking-[0.16em]"
                            >
                              <MessageCircle className="size-4" />
                              REGULARIZAR_TRILHA_NO_WHATSAPP
                            </a>
                          ) : (
                            <Button
                              asChild
                              className="ova-btn-cyber h-10 w-full font-mono text-xs font-bold uppercase tracking-[0.16em]"
                              onClick={() => setActiveJourneyId(journey.id)}
                            >
                              <Link to={`/trilhas/${journey.slug}`}>
                                ABRIR_TRILHA
                                <ArrowRight className="size-4" />
                              </Link>
                            </Button>
                          )}
                        </div>
                      </Card>
                    );
                  }
                )}
              </div>
            </section>
          )}

          {/* Seção 2: Outras Trilhas Disponíveis na Code Wave (Vitrine / Cross-sell) */}
          {availableCards.length > 0 && (
            <section
              className="space-y-3"
              aria-label="Outras trilhas disponíveis na Code Wave"
            >
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-amber-300">
                <Sparkles className="size-3.5" />
                <span>TRILHAS_DISPONÍVEIS_PARA_MATRÍCULA // ストア</span>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {availableCards.map(({ journey, techCount, techPreview }) => (
                  <Card
                    key={journey.id}
                    className="ova-glass-panel ova-hud-frame flex flex-col justify-between overflow-hidden rounded-2xl border-amber-400/35 p-0"
                  >
                    <div className="space-y-4 p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/12 text-amber-300">
                            <BlockIcon
                              iconName={journey.icon_name}
                              className="size-6"
                            />
                          </div>
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge
                                variant="outline"
                                className="border-amber-400/45 bg-amber-500/12 font-mono text-[10px] uppercase tracking-[0.16em] text-amber-200"
                              >
                                {journey.badge_label || "TRILHA"}
                              </Badge>
                              {journey.level_label && (
                                <Badge
                                  variant="outline"
                                  className="border-secondary/35 bg-black/40 font-mono text-[10px] text-secondary"
                                >
                                  {journey.level_label}
                                </Badge>
                              )}
                            </div>
                            <h2 className="font-mono text-2xl font-bold tracking-[0.1em] text-foreground">
                              {toTerminalTitle(journey.name)}
                            </h2>
                            {journey.subtitle && (
                              <p className="text-xs text-muted-foreground">
                                {journey.subtitle}
                              </p>
                            )}
                          </div>
                        </div>

                        <Badge
                          variant="outline"
                          className="shrink-0 border-amber-400/50 bg-amber-500/12 font-mono text-[11px] text-amber-300"
                        >
                          <Lock className="mr-1 size-3" />
                          VITRINE
                        </Badge>
                      </div>

                      {journey.description && (
                        <p className="text-sm leading-relaxed text-foreground/80">
                          {journey.description}
                        </p>
                      )}

                      <div className="grid grid-cols-1 gap-2 rounded-xl border border-amber-400/25 bg-black/40 p-3.5 text-xs sm:grid-cols-2">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            Investimento base
                          </span>
                          <p className="mt-0.5 font-mono text-sm font-bold text-amber-200">
                            {journey.monthly_price_cents > 0
                              ? `${formatBrl(journey.monthly_price_cents)} / mês`
                              : "Sob consulta"}
                          </p>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            Grade técnica
                          </span>
                          <p className="mt-0.5 font-mono text-sm font-bold text-secondary">
                            {techCount}{" "}
                            {techCount === 1 ? "disciplina" : "disciplinas"}
                          </p>
                        </div>
                        {journey.prerequisites && (
                          <div className="sm:col-span-2">
                            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                              Pré-requisito recomendado
                            </span>
                            <p className="mt-0.5 text-foreground/85">
                              {journey.prerequisites}
                            </p>
                          </div>
                        )}
                      </div>

                      {techPreview.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {techPreview.map((t) => (
                            <span
                              key={t.slug}
                              className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/20 bg-black/35 px-2 py-1 font-mono text-[11px] text-foreground/80"
                            >
                              {t.img ? (
                                <img
                                  src={t.img}
                                  alt=""
                                  className="size-3.5 object-contain opacity-85"
                                />
                              ) : (
                                <Layers className="size-3 text-amber-300" />
                              )}
                              {t.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-amber-400/20 bg-black/35 px-6 py-3.5">
                      <a
                        href={buildRequestUrl(journey.name, false)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-amber-400/60 bg-amber-500/15 px-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-amber-200 transition-colors hover:bg-amber-500/25"
                      >
                        <MessageCircle className="size-4" />
                        SOLICITAR_MATRÍCULA_OU_PACOTE
                      </a>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
