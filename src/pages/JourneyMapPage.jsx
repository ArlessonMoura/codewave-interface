import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  MessageCircle,
  Sparkles,
  Zap,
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
import { useTrackBlocks } from "@/hooks/useTrackBlocks";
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

export default function JourneyMapPage() {
  const { journeySlug } = useParams();
  const {
    user,
    profile,
    isAdminMaster,
    isDevPreview,
    accessState,
    getJourneyAccess,
  } = useAuth();
  const { journeys, activeJourney, setActiveJourneyId } = useActiveJourney();

  const targetJourney = useMemo(() => {
    if (journeySlug) {
      return (
        journeys.find((j) => j.slug === journeySlug) ||
        activeJourney
      );
    }
    return activeJourney;
  }, [journeySlug, journeys, activeJourney]);

  useEffect(() => {
    if (targetJourney?.id && journeySlug) {
      setActiveJourneyId(targetJourney.id);
    }
  }, [targetJourney?.id, journeySlug, setActiveJourneyId]);

  const journeyAccess = getJourneyAccess
    ? getJourneyAccess(targetJourney?.id)
    : { isEnrolled: true, isAllowed: true, isBlocked: false, accessState };
  const effectiveAccess = journeyAccess.accessState ?? accessState;
  const isJourneyRestricted = !isAdminMaster && !journeyAccess.isAllowed;

  const blocks = useTrackBlocks(targetJourney?.id);
  const [tracks, setTracks] = useState([]);
  const [completedIds, setCompletedIds] = useState(getCompletedTopicIds);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    contentService
      .fetchTracks({
        journeyId: targetJourney?.id ?? null,
        includeDrafts: isAdminMaster,
        isDevPreview,
      })
      .then(({ tracks: loaded }) => {
        if (active) {
          setTracks(Array.isArray(loaded) ? loaded : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [targetJourney?.id, isAdminMaster, isDevPreview]);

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

  const journeyStats = useMemo(() => {
    let mainTotal = 0;
    let mainDone = 0;
    let tracksCompleted = 0;
    let nextRecommendedTrack = null;

    const sectors = blocks.map((block, idx) => {
      const blockTracks = tracks
        .filter(
          (t) =>
            (t.blockId && t.blockId === block.id) ||
            t.category === block.slug ||
            t.block === block.name
        )
        .map((trk) => {
          const ids = getTechnologyChecklistIds(trk);
          const total = ids.length;
          const done = ids.filter((id) => completedSet.has(id)).length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const isLocked = Boolean(
            isJourneyRestricted ||
              (trk.extra && !effectiveAccess?.canAccessExtra)
          );
          const isComplete = total > 0 && done >= total;
          const inProgress = !isComplete && done > 0;

          if (!trk.extra) {
            mainTotal += total;
            mainDone += done;
            if (isComplete) tracksCompleted += 1;
            if (!isComplete && !nextRecommendedTrack) {
              nextRecommendedTrack = trk;
            }
          }

          return {
            ...trk,
            total,
            done,
            pct,
            isLocked,
            isComplete,
            inProgress,
          };
        });

      const sectorTotal = blockTracks.reduce((acc, t) => acc + t.total, 0);
      const sectorDone = blockTracks.reduce((acc, t) => acc + t.done, 0);
      const sectorPct =
        sectorTotal > 0 ? Math.round((sectorDone / sectorTotal) * 100) : 0;

      return {
        ...block,
        sectorCode: `SETOR.${String(idx + 1).padStart(2, "0")}`,
        tracks: blockTracks,
        sectorTotal,
        sectorDone,
        sectorPct,
        isComplete: sectorTotal > 0 && sectorDone >= sectorTotal,
      };
    });

    const mainPct = mainTotal > 0 ? Math.round((mainDone / mainTotal) * 100) : 0;
    const remainingMain = Math.max(0, mainTotal - mainDone);
    const hasExtraBlock = blocks.some((b) => Boolean(b.is_extra));

    return {
      sectors,
      mainTotal,
      mainDone,
      mainPct,
      remainingMain,
      hasExtraBlock,
      tracksCompleted,
      totalMainTracks: tracks.filter((t) => !t.extra).length,
      nextRecommendedTrack,
    };
  }, [blocks, tracks, completedSet, effectiveAccess?.canAccessExtra, isJourneyRestricted]);

  const rank = resolveJourneyRank(targetJourney?.ranks, journeyStats.mainPct);
  const studentName = profile?.full_name?.trim() || "um estudante";
  const whatsappUrl = `https://wa.me/${COURSE_META.whatsappNumber}?text=${encodeURIComponent(
    journeyAccess.isBlocked
      ? `Olá! Sou ${studentName} da Code Wave e gostaria de regularizar minha matrícula na trilha "${targetJourney?.name || "Trilha"}".`
      : `Olá! Sou ${studentName} da Code Wave e quero me matricular na trilha "${targetJourney?.name || "Trilha"}".`
  )}`;

  return (
    <div className="space-y-6">
      {/* Painel Superior de Patente & Progresso Geral */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="space-y-4 px-6 pt-5 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-secondary/40 bg-secondary/8 font-mono text-xs uppercase tracking-[0.18em] text-secondary hover:bg-secondary/18"
            >
              <Link to="/trilhas">
                <ArrowLeft className="size-3.5" />
                TODAS_AS_TRILHAS
              </Link>
            </Button>

            {journeyAccess.cohort && (
              <Badge
                variant="outline"
                className="border-secondary/45 bg-secondary/10 font-mono text-xs text-secondary"
              >
                TURMA: {journeyAccess.cohort.code}
              </Badge>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
                <span className="ova-led size-1.5 text-secondary" />
                <span>
                  SYS.TRILHA // ネオン・ルート
                  {targetJourney?.subtitle ? ` // ${targetJourney.subtitle}` : ""}
                </span>
              </div>
              <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
                {toTerminalTitle(targetJourney?.name || "TRILHA_CODEWAVE")}
              </CardTitle>
              <CardDescription className="text-sm text-foreground/80">
                {rank.hint || targetJourney?.description}
              </CardDescription>
            </div>

            <div
              className={`inline-flex shrink-0 items-center gap-2 self-start rounded-xl border px-4 py-2.5 font-mono sm:self-center ${rank.accent}`}
            >
              <Cpu className="size-5 shrink-0" />
              <div>
                <span className="block text-[10px] tracking-[0.2em] opacity-85">
                  パイロット // {rank.code}
                </span>
                <span className="text-sm font-bold tracking-[0.14em]">
                  {rank.title}
                </span>
              </div>
            </div>
          </div>

          {isJourneyRestricted && (
            <div
              role="note"
              className="flex flex-col gap-3 rounded-xl border border-destructive/50 bg-destructive/12 px-4 py-3.5 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 size-4 shrink-0 text-destructive" />
                <p>
                  {journeyAccess.isBlocked
                    ? journeyAccess.accessState?.blockReason ||
                      "Esta trilha está com acesso suspenso individualmente. Regularize para retomar suas aulas."
                    : "Você ainda não está matriculado nesta trilha. Explore a ementa abaixo e solicite sua matrícula."}
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ova-btn-cyber inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em]"
              >
                <MessageCircle className="size-3.5" />
                {journeyAccess.isBlocked ? "REGULARIZAR" : "SOLICITAR_MATRÍCULA"}
              </a>
            </div>
          )}

          {/* Barra energética de progresso geral */}
          <div className="space-y-2 rounded-xl border border-secondary/30 bg-black/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="uppercase tracking-[0.18em] text-secondary">
                SINCRONIZAÇÃO
              </span>
              <span className="text-sm font-bold text-[#c4ff00]">
                {journeyStats.mainPct}% ({journeyStats.mainDone}/
                {journeyStats.mainTotal} tópicos •{" "}
                {journeyStats.tracksCompleted}/{journeyStats.totalMainTracks}{" "}
                disciplinas)
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full border border-secondary/30 bg-black/75">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ff14c8] via-[#00f5ff] to-[#c4ff00] shadow-[0_0_16px_rgba(0,245,255,0.55)] transition-all duration-500"
                style={{ width: `${journeyStats.mainPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
              {journeyStats.hasExtraBlock ? (
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-amber-300" />
                  {journeyStats.remainingMain === 0
                    ? "Núcleo da trilha 100% concluído — elegível para o Módulo Especial!"
                    : `Faltam ${journeyStats.remainingMain} tópicos no núcleo desta trilha para liberar o Módulo Especial.`}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-secondary" />
                  {journeyStats.remainingMain === 0
                    ? "Trilha 100% sincronizada!"
                    : `Faltam ${journeyStats.remainingMain} tópicos para concluir esta trilha.`}
                </span>
              )}

              {!isJourneyRestricted && journeyStats.nextRecommendedTrack && (
                <Link
                  to={`/trilha/${journeyStats.nextRecommendedTrack.slug}`}
                  className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-secondary hover:underline"
                >
                  <Zap className="size-3.5 text-[#c4ff00]" />
                  PRÓXIMO_ALVO: {journeyStats.nextRecommendedTrack.name}
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Circuito Visual de Setores Conectados */}
      {loading ? (
        <Card className="ova-glass-panel rounded-2xl p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-secondary">
            MAPEANDO_CIRCUITO_NEON...
          </p>
        </Card>
      ) : (
        <div className="relative space-y-6">
          {journeyStats.sectors.map((sector, sectorIdx) => {
            const isLast = sectorIdx === journeyStats.sectors.length - 1;
            const sectorLit = sector.isComplete || sector.sectorDone > 0;

            return (
              <div key={sector.id} className="relative">
                {/* Conector vertical estilo circuito entre setores */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-6 left-7 hidden h-6 w-0.5 sm:block ${
                      sector.isComplete
                        ? "bg-gradient-to-b from-[#c4ff00] to-secondary shadow-[0_0_10px_#c4ff00]"
                        : sectorLit
                          ? "bg-gradient-to-b from-secondary to-primary/50"
                          : "bg-secondary/25"
                    }`}
                  />
                )}

                <Card
                  className={`ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0 ${
                    sector.isComplete
                      ? "border-[#c4ff00]/45"
                      : sector.is_extra
                        ? "border-amber-400/35"
                        : "border-secondary/30"
                  }`}
                >
                  <CardHeader className="flex flex-col gap-2 border-b border-secondary/20 bg-black/35 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${
                          sector.isComplete
                            ? "border-[#c4ff00]/70 bg-[#c4ff00]/15 text-[#c4ff00]"
                            : sector.is_extra
                              ? "border-amber-400/55 bg-amber-500/12 text-amber-300"
                              : "border-secondary/50 bg-secondary/12 text-secondary"
                        }`}
                      >
                        <BlockIcon
                          iconName={sector.icon_name}
                          iconUrl={sector.icon_url}
                          className="size-5"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                          <span>{sector.sectorCode}</span>
                          {sector.is_extra && (
                            <span className="rounded border border-amber-400/45 bg-amber-500/12 px-1.5 py-0.5 text-[10px] text-amber-300">
                              EXTRA
                            </span>
                          )}
                        </div>
                        <CardTitle className="font-mono text-xl tracking-[0.1em] text-foreground">
                          {sector.label}
                        </CardTitle>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge
                        variant="outline"
                        className={
                          sector.isComplete
                            ? "border-[#c4ff00]/65 bg-[#c4ff00]/15 font-mono text-xs text-[#c4ff00]"
                            : "border-secondary/45 bg-secondary/10 font-mono text-xs text-secondary"
                        }
                      >
                        {sector.sectorPct}% • {sector.sectorDone}/
                        {sector.sectorTotal}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="p-5">
                    {sector.tracks.length === 0 ? (
                      <p className="text-xs italic text-muted-foreground">
                        Nenhuma disciplina cadastrada neste setor ainda.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {sector.tracks.map((trk) => (
                          <Link
                            key={trk.slug}
                            to={`/trilha/${trk.slug}`}
                            className={`group flex flex-col justify-between gap-3 rounded-xl border p-4 transition-all ${
                              trk.isComplete
                                ? "border-[#c4ff00]/60 bg-[#c4ff00]/8 shadow-[0_0_18px_rgba(196,255,0,0.14)] hover:border-[#c4ff00]"
                                : trk.inProgress
                                  ? "border-secondary/60 bg-secondary/10 shadow-[0_0_18px_rgba(0,245,255,0.16)] hover:border-secondary"
                                  : trk.isLocked
                                    ? "border-amber-400/30 bg-black/35 opacity-80 hover:border-amber-400/60"
                                    : "border-secondary/20 bg-black/35 hover:border-secondary/50"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-secondary/25 bg-black/50 p-2">
                                {trk.img ? (
                                  <img
                                    src={trk.img}
                                    alt=""
                                    loading="lazy"
                                    className="size-8 object-contain"
                                  />
                                ) : (
                                  <Layers className="size-6 text-secondary/80" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-mono text-base font-bold text-foreground group-hover:text-secondary">
                                  {trk.name}
                                </p>
                                <p className="font-mono text-xs text-muted-foreground">
                                  {trk.done}/{trk.total} tópicos
                                </p>
                              </div>
                              {trk.isComplete ? (
                                <CheckCircle2 className="size-5 shrink-0 text-[#c4ff00]" />
                              ) : trk.isLocked ? (
                                <Lock className="size-4 shrink-0 text-amber-300" />
                              ) : null}
                            </div>

                            <div className="space-y-1.5">
                              <div className="h-1.5 overflow-hidden rounded-full bg-black/65">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    trk.isComplete
                                      ? "bg-[#c4ff00]"
                                      : "bg-gradient-to-r from-[#ff14c8] to-[#00f5ff]"
                                  }`}
                                  style={{ width: `${trk.pct}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
                                <span
                                  className={
                                    trk.isComplete
                                      ? "text-[#c4ff00]"
                                      : trk.inProgress
                                        ? "text-secondary"
                                        : trk.isLocked
                                          ? "text-amber-300"
                                          : "text-muted-foreground"
                                  }
                                >
                                  {trk.isComplete
                                    ? "SINCRONIZADA"
                                    : trk.inProgress
                                      ? `EM_CURSO ${trk.pct}%`
                                      : trk.isLocked
                                        ? "VITRINE_EXTRA"
                                        : "PRONTA"}
                                </span>
                                <span className="text-secondary/80 transition-transform group-hover:translate-x-0.5">
                                  ABRIR →
                                </span>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
