import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  FolderKanban,
  Layers,
  Lock,
  Sparkles,
} from "lucide-react";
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
  buildTopicLessonSlug,
  COURSE_META,
  getTechnologyChecklistIds,
} from "@/lib/catalogConstants";
import { toTerminalTitle } from "@/lib/terminalText";
import { contentService } from "@/services/contentService";
import {
  getCompletedTopicIds,
  loadUserCompletedTopicIds,
  syncToggleCompletedTopic,
} from "@/services/progressService";

const WHATSAPP_EXTRA_URL =
  "https://wa.me/5581998909050?text=" +
  encodeURIComponent(
    "Olá! Concluí o Bootcamp Principal da Trilha Neon e quero desbloquear o Módulo Especial (Electron, React Native e AWS)."
  );

export default function TrackDetailPage() {
  const { slug } = useParams();
  const { user, isAdminMaster, isDevPreview, accessState, getJourneyAccess } =
    useAuth();
  const [tech, setTech] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completedIds, setCompletedIds] = useState(getCompletedTopicIds);

  useEffect(() => {
    let active = true;
    contentService
      .fetchTrackBySlug(slug, { includeDrafts: isAdminMaster, isDevPreview })
      .then(({ track }) => {
        if (active) {
          setTech(track);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, isAdminMaster, isDevPreview]);

  useEffect(() => {
    let active = true;
    loadUserCompletedTopicIds(user?.id).then((ids) => {
      if (active) setCompletedIds(ids);
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  if (loading) {
    return (
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-8 text-center">
        <p className="font-mono text-sm uppercase tracking-[0.2em] text-secondary">
          CARREGANDO_DISCIPLINA_DO_BANCO...
        </p>
      </Card>
    );
  }

  if (!tech) {
    return (
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="space-y-2 p-6 text-center">
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl tracking-widest">
            DISCIPLINA_NÃO_ENCONTRADA
          </CardTitle>
          <CardDescription>
            A disciplina solicitada não existe no catálogo atual da Code Wave.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center pb-6">
          <Button
            asChild
            className="ova-btn-cyber font-mono text-sm uppercase tracking-[0.2em]"
          >
            <Link to="/home">
              <ArrowLeft className="size-4" />
              VOLTAR_AO_CATÁLOGO
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const journeyAccess = getJourneyAccess
    ? getJourneyAccess(tech.journeyId)
    : { isEnrolled: true, isAllowed: true, isBlocked: false, accessState };
  const effectiveAccess = journeyAccess.accessState ?? accessState;
  const isJourneyRestricted = !isAdminMaster && !journeyAccess.isAllowed;
  const isLockedExtra = Boolean(tech.extra && !effectiveAccess?.canAccessExtra);
  const canRequestExtra = Boolean(
    tech.extra && !isJourneyRestricted && effectiveAccess?.canRequestExtra
  );
  const isLocked = isJourneyRestricted || isLockedExtra;

  async function toggleItem(itemId, lessonId = null) {
    if (isLocked) return;
    const nextIds = await syncToggleCompletedTopic({
      userId: user?.id,
      trackSlug: tech.slug,
      itemKey: itemId,
      lessonId,
      prevIds: completedIds,
    });
    setCompletedIds(nextIds);
  }

  const allItemIds = getTechnologyChecklistIds(tech);
  const totalItems = allItemIds.length;
  const completedCount = allItemIds.filter((id) =>
    completedIds.includes(id)
  ).length;
  const progressPct =
    totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />

      {/* Cabeçalho da Tecnologia selecionada */}
      <CardHeader className="flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-secondary/40 bg-secondary/8 font-mono text-xs uppercase tracking-[0.2em] text-secondary hover:border-secondary hover:bg-secondary/18 hover:text-secondary"
          >
            <Link to="/home">
              <ArrowLeft className="size-3.5" />
              VOLTAR_AO_CATÁLOGO
            </Link>
          </Button>

          <div className="flex items-center gap-2">
            {isJourneyRestricted && (
          <div
            role="note"
            className="flex flex-col gap-3 rounded-xl border border-destructive/50 bg-destructive/12 px-4 py-3.5 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 size-4 shrink-0 text-destructive" />
              <p>
                {journeyAccess.isBlocked
                  ? journeyAccess.accessState?.blockReason ||
                    "O acesso a esta trilha está temporariamente suspenso. Regularize apenas esta trilha sem afetar suas demais trilhas ativas."
                  : "Esta disciplina pertence a uma trilha em que você ainda não está matriculado. Você pode visualizar a ementa e solicitar matrícula pela página Explorar Trilhas."}
              </p>
            </div>
            <Button
              asChild
              size="sm"
              className="ova-btn-cyber shrink-0 font-mono text-xs uppercase tracking-[0.14em]"
            >
              <Link to="/trilhas">VER_TRILHAS</Link>
            </Button>
          </div>
        )}

        {tech.extra && (
              <Badge
                variant="outline"
                className="gap-1 border-amber-400/50 bg-amber-500/12 font-mono text-xs uppercase tracking-[0.18em] text-amber-300"
              >
                {isLockedExtra && <Lock className="size-3" />}
                {isLockedExtra ? "Módulo extra (vitrine)" : "Módulo extra"}
              </Badge>
            )}
            <Badge
              variant="outline"
              className="border-primary/50 bg-primary/12 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-primary"
            >
              Bloco: {tech.block}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="ova-icon-dock flex size-24 shrink-0 items-center justify-center rounded-2xl p-3">
            {tech.img ? (
              <img
                src={tech.img}
                alt={`Emblema ${tech.name}`}
                width={72}
                height={72}
                className="size-18 object-contain drop-shadow-[0_0_12px_rgba(0,245,255,0.45)]"
              />
            ) : (
              <Layers className="size-12 text-secondary/75" />
            )}
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-secondary/85">
              <span className="ova-led size-1.5 text-secondary" />
              <span>
                トラック // {tech.block} //{" "}
                {String(tech.modules.length).padStart(2, "0")}{" "}
                {tech.modules.length === 1 ? "MÓDULO" : "MÓDULOS"}
              </span>
            </div>
            <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
              {toTerminalTitle(tech.name)}
            </CardTitle>

            {/* Barra de progresso HUD */}
            {!isLocked && (
              <div className="max-w-md space-y-1.5 pt-1">
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="size-3.5 text-secondary" />
                    {String(completedCount).padStart(2, "0")} /{" "}
                    {String(totalItems).padStart(2, "0")} CONCLUÍDOS
                  </span>
                  <span className="text-[#c4ff00]">{progressPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full border border-secondary/30 bg-black/50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-[#c4ff00] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {isJourneyRestricted && (
          <div
            role="note"
            className="flex flex-col gap-3 rounded-xl border border-destructive/50 bg-destructive/12 px-4 py-3.5 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 size-4 shrink-0 text-destructive" />
              <p>
                {journeyAccess.isBlocked
                  ? journeyAccess.accessState?.blockReason ||
                    "O acesso a esta trilha está temporariamente suspenso. Regularize apenas esta trilha sem afetar suas demais trilhas ativas."
                  : "Esta disciplina pertence a uma trilha em que você ainda não está matriculado. Você pode visualizar a ementa e solicitar matrícula pela página Explorar Trilhas."}
              </p>
            </div>
            <Button
              asChild
              size="sm"
              className="ova-btn-cyber shrink-0 font-mono text-xs uppercase tracking-[0.14em]"
            >
              <Link to="/trilhas">VER_TRILHAS</Link>
            </Button>
          </div>
        )}

        {tech.extra && (
          <div
            role="note"
            className="flex flex-col gap-3 rounded-xl border border-amber-400/40 bg-amber-500/8 px-4 py-3.5 text-sm text-amber-100/95 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              {isLockedExtra ? (
                <Lock className="mt-0.5 size-4 shrink-0 text-amber-300" />
              ) : (
                <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-300" />
              )}
              <div className="space-y-0.5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-amber-300">
                  {isLockedExtra
                    ? canRequestExtra
                      ? "VOCÊ JÁ ESTÁ ELEGÍVEL PARA ESTE MÓDULO EXTRA"
                      : "DISPONÍVEL APÓS CONCLUSÃO INTEGRAL (100%) DO BOOTCAMP PRINCIPAL"
                    : "MÓDULO EXTRA HABILITADO"}
                </p>
                <p className="text-amber-100/90">{COURSE_META.extraModuleNote}</p>
              </div>
            </div>

            {canRequestExtra && (
              <Button
                asChild
                size="sm"
                className="ova-btn-cyber shrink-0 font-mono text-xs uppercase tracking-[0.18em]"
              >
                <a
                  href={WHATSAPP_EXTRA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  DESBLOQUEAR_MÓDULO_EXTRA
                </a>
              </Button>
            )}
          </div>
        )}
      </CardHeader>

      <div className="ova-laser-line opacity-80" aria-hidden="true" />

      {/* Lista de Módulos, Tópicos e Projetos Oficiais */}
      <CardContent className="space-y-6 p-6">
        {tech.modules.map((mod, modIndex) => {
          const isProjectOnly = mod.topics.length === 0;
          const projectItemId = `${mod.id}::project`;
          const projectDone = completedIds.includes(projectItemId);

          return (
            <section
              key={mod.id}
              className="rounded-xl border border-secondary/25 bg-black/30 p-5 backdrop-blur-sm"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-secondary/20 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded border border-secondary/40 bg-secondary/10 px-2 py-0.5 font-mono text-xs tracking-[0.2em] text-secondary">
                    MOD.{String(modIndex + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-mono text-xl font-bold tracking-wider text-foreground">
                    {mod.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {mod.tag && (
                    <Badge
                      variant="outline"
                      className="border-secondary/50 bg-secondary/12 font-mono text-[11px] uppercase tracking-[0.18em] text-secondary"
                    >
                      {mod.tag}
                    </Badge>
                  )}
                  {mod.meta && (
                    <Badge
                      variant="outline"
                      className="border-amber-400/45 bg-amber-500/10 font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300"
                    >
                      {mod.meta}
                    </Badge>
                  )}
                </div>
              </div>

              {mod.desc && (
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                  {mod.desc}
                </p>
              )}

              {!isProjectOnly && (
                <ol className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {mod.topics.map((topic, tIdx) => {
                    const itemId = `${mod.id}::topic-${tIdx}`;
                    const remoteLesson = mod.lessons?.[tIdx] ?? null;
                    const lessonSlug =
                      remoteLesson?.slug || buildTopicLessonSlug(mod.id, tIdx);
                    const isDone =
                      !isLocked && completedIds.includes(itemId);

                    return (
                      <li key={itemId}>
                        <div
                          className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 transition-all ${
                            isLocked
                              ? "border-border/35 bg-background/35 text-muted-foreground opacity-80"
                              : isDone
                                ? "border-[#c4ff00]/50 bg-[#c4ff00]/10 text-[#c4ff00]"
                                : "border-border/50 bg-background/55 text-foreground hover:border-secondary/60 hover:bg-secondary/10"
                          }`}
                        >
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() =>
                              toggleItem(itemId, remoteLesson?.id ?? null)
                            }
                            aria-pressed={isDone}
                            aria-label={`Marcar tópico ${topic} como ${
                              isDone ? "não concluído" : "concluído"
                            }`}
                            className={`flex size-7 shrink-0 items-center justify-center rounded-md ${
                              isLocked
                                ? "cursor-not-allowed text-amber-300/75"
                                : isDone
                                  ? "cursor-pointer text-[#c4ff00]"
                                  : "cursor-pointer text-secondary/75 hover:text-secondary"
                            }`}
                          >
                            {isLocked ? (
                              <Lock className="size-3.5" />
                            ) : isDone ? (
                              <CheckCircle2 className="size-4" />
                            ) : (
                              <Circle className="size-4" />
                            )}
                          </button>

                          <span className="font-mono text-xs tracking-widest text-muted-foreground">
                            {String(tIdx + 1).padStart(2, "0")}
                          </span>

                          {isLocked ? (
                            <span className="flex-1 text-sm font-medium">
                              {topic}
                            </span>
                          ) : (
                            <Link
                              to={`/trilha/${tech.slug}/aula/${lessonSlug}`}
                              className="group/lesson flex flex-1 items-center justify-between gap-2 text-left"
                            >
                              <span
                                className={`text-sm font-medium transition-colors group-hover/lesson:text-secondary ${
                                  isDone
                                    ? "line-through decoration-[#c4ff00]/55"
                                    : ""
                                }`}
                              >
                                {topic}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-secondary/70 transition-transform group-hover/lesson:translate-x-0.5 group-hover/lesson:text-secondary">
                                AULA &gt;&gt;
                              </span>
                            </Link>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {mod.project && (
                <div
                  className={`${
                    isProjectOnly ? "" : "mt-4"
                  } flex flex-col gap-3 rounded-lg border border-primary/35 bg-primary/8 p-4 sm:flex-row sm:items-center sm:justify-between`}
                >
                  <div className="flex items-start gap-3">
                    <FolderKanban className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div className="space-y-0.5">
                      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
                        {isProjectOnly ? "Skills exercitadas" : "Projeto prático"}
                      </span>
                      <p className="text-sm text-foreground/95">
                        {mod.project}
                      </p>
                    </div>
                  </div>

                  {isProjectOnly && !isLockedExtra && (
                    <button
                      type="button"
                      onClick={() => toggleItem(projectItemId)}
                      aria-pressed={projectDone}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.18em] transition-all ${
                        projectDone
                          ? "border-[#c4ff00]/60 bg-[#c4ff00]/15 text-[#c4ff00]"
                          : "border-secondary/45 bg-black/40 text-secondary hover:bg-secondary/15"
                      }`}
                    >
                      {projectDone ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <Circle className="size-4" />
                      )}
                      {projectDone ? "CONCLUÍDO" : "MARCAR_CONCLUÍDO"}
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </CardContent>
    </Card>
  );
}
