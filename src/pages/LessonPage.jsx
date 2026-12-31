import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Circle,
  ListTree,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { LessonRenderer } from "@/components/lesson/LessonRenderer";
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
import { buildTopicLessonSlug } from "@/lib/catalogConstants";
import { extractLessonOutline } from "@/lib/lessonOutline";
import { sanitizeLessonHtml } from "@/lib/sanitizeHtml";
import { toTerminalTitle } from "@/lib/terminalText";
import { contentService } from "@/services/contentService";
import {
  getCompletedTopicIds,
  loadUserCompletedTopicIds,
  syncToggleCompletedTopic,
} from "@/services/progressService";
import {
  isLessonBookmarked,
  saveLastVisitedLesson,
  toggleBookmarkedLesson,
} from "@/services/studyStateService";

function flattenTrackLessons(tech) {
  if (!tech) return [];
  const items = [];

  tech.modules.forEach((mod, modIdx) => {
    if (mod.topics.length === 0) {
      items.push({
        lessonSlug: `${mod.id}-projeto`,
        itemKey: `${mod.id}::project`,
        lessonId: null,
        title: mod.title,
        moduleTitle: mod.title,
        moduleCode: `MOD.${String(modIdx + 1).padStart(2, "0")}`,
        project: mod.project,
        desc: mod.desc,
        contentHtml: "",
      });
      return;
    }

    mod.topics.forEach((topicTitle, tIdx) => {
      const remoteLesson = mod.lessons?.[tIdx] ?? null;
      items.push({
        lessonSlug: remoteLesson?.slug || buildTopicLessonSlug(mod.id, tIdx),
        itemKey: `${mod.id}::topic-${tIdx}`,
        lessonId: remoteLesson?.id ?? null,
        title: topicTitle,
        moduleTitle: mod.title,
        moduleCode: `MOD.${String(modIdx + 1).padStart(2, "0")}`,
        project: mod.project,
        desc: mod.desc,
        contentHtml: remoteLesson?.content_html ?? "",
      });
    });
  });

  return items;
}

function buildDefaultLessonHtml(tech, lesson) {
  const safeTech = tech.name.replace(/</g, "&lt;");
  const safeMod = lesson.moduleTitle.replace(/</g, "&lt;");
  const safeTitle = lesson.title.replace(/</g, "&lt;");
  const projectBlock = lesson.project
    ? `<div class="cw-callout-project" data-cw-callout="project"><strong>Projeto prático do módulo:</strong> ${lesson.project.replace(/</g, "&lt;")}</div>`
    : "";
  const descBlock = lesson.desc
    ? `<p>${lesson.desc.replace(/</g, "&lt;")}</p>`
    : "";

  return `
    <h1>${safeTitle}</h1>
    <p>Esta aula integra o módulo <strong>${safeMod}</strong> da disciplina <strong>${safeTech}</strong> (Bloco <u>${tech.block}</u>).</p>
    ${descBlock}
    <div class="cw-callout-tip" data-cw-callout="tip">
      <strong>Material padronizado em preparação no Studio Code Wave:</strong> assim que o Adm Master publicar o conteúdo completo desta aula no Studio Code Wave, textos, links de projetos no GitHub, blocos de código e exercícios aparecerão automaticamente aqui.
    </div>
    <h2>Objetivos de estudo deste tópico</h2>
    <ul>
      <li>Compreender o modelo mental e a aplicação prática de <strong>${safeTitle}</strong>.</li>
      <li>Praticar no terminal/editor local conectando o conceito ao projeto do módulo.</li>
      <li>Marcar esta aula como concluída após dominar o conteúdo e tirar dúvidas com a turma.</li>
    </ul>
    ${projectBlock}
  `;
}

export default function LessonPage() {
  const { slug, lessonSlug } = useParams();
  const { user, isAdminMaster, isDevPreview, accessState, getJourneyAccess } =
    useAuth();
  const [tech, setTech] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lessonContentHtml, setLessonContentHtml] = useState(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [completedIds, setCompletedIds] = useState(getCompletedTopicIds);
  const [bookmarked, setBookmarked] = useState(() =>
    isLessonBookmarked(user?.id, slug, lessonSlug)
  );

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

  const lessons = useMemo(() => flattenTrackLessons(tech), [tech]);
  const currentIndex = lessons.findIndex((item) => item.lessonSlug === lessonSlug);
  const currentLesson = currentIndex >= 0 ? lessons[currentIndex] : null;
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < lessons.length - 1
      ? lessons[currentIndex + 1]
      : null;

  const activeLessonId = currentLesson?.lessonId ?? null;
  const journeyAccess = getJourneyAccess
    ? getJourneyAccess(tech?.journeyId)
    : { isEnrolled: true, isAllowed: true, isBlocked: false, accessState };
  const effectiveAccess = journeyAccess.accessState ?? accessState;
  const isJourneyRestricted = Boolean(
    tech && !isAdminMaster && !journeyAccess.isAllowed
  );
  const isLockedExtra = Boolean(tech?.extra && !effectiveAccess?.canAccessExtra);
  const isLocked = isJourneyRestricted || isLockedExtra;

  // Sincroniza estado de favorito e registra última aula visitada ("Continuar de onde parei")
  useEffect(() => {
    Promise.resolve().then(() => {
      setBookmarked(isLessonBookmarked(user?.id, slug, lessonSlug));
    });

    if (tech && currentLesson && !isLocked) {
      saveLastVisitedLesson(user?.id, {
        trackSlug: tech.slug,
        trackName: tech.name,
        lessonSlug: currentLesson.lessonSlug,
        lessonTitle: currentLesson.title,
        moduleTitle: currentLesson.moduleTitle,
      });
    }
  }, [user?.id, slug, lessonSlug, tech, currentLesson, isLocked]);

  useEffect(() => {
    if (!activeLessonId || isDevPreview) {
      return;
    }

    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        setLessonContentHtml(null);
        setLoadingContent(true);
      }
    });

    contentService
      .fetchLessonContent(activeLessonId, { isDevPreview })
      .then((html) => {
        if (active) {
          setLessonContentHtml(html ?? "");
          setLoadingContent(false);
        }
      })
      .catch(() => {
        if (active) {
          setLessonContentHtml("");
          setLoadingContent(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activeLessonId, isDevPreview]);

  const effectiveHtml = useMemo(() => {
    if (!tech || !currentLesson) return "";
    const raw = isDevPreview
      ? currentLesson.contentHtml
      : (lessonContentHtml ?? currentLesson.contentHtml);
    return loadingContent
      ? "<p>Carregando conteúdo da aula...</p>"
      : raw?.trim() || buildDefaultLessonHtml(tech, currentLesson);
  }, [tech, currentLesson, isDevPreview, lessonContentHtml, loadingContent]);

  const headings = useMemo(() => {
    if (!effectiveHtml) return [];
    return extractLessonOutline(sanitizeLessonHtml(effectiveHtml)).headings;
  }, [effectiveHtml]);

  if (loading) {
    return (
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-8 text-center">
        <p className="font-mono text-sm uppercase tracking-[0.2em] text-secondary">
          CARREGANDO_AULA_DO_BANCO...
        </p>
      </Card>
    );
  }

  if (!tech || !currentLesson) {
    return (
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="space-y-2 p-6 text-center">
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl tracking-widest">
            AULA_NÃO_ENCONTRADA
          </CardTitle>
          <CardDescription>
            Não encontramos esta aula na disciplina selecionada.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center pb-6">
          <Button
            asChild
            className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.2em]"
          >
            <Link to={tech ? `/trilha/${tech.slug}` : "/home"}>
              <ArrowLeft className="size-4" />
              VOLTAR
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isJourneyRestricted) {
    return (
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="space-y-3 p-6 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-destructive/55 bg-destructive/15 text-destructive">
            <Lock className="size-7" />
          </div>
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl tracking-widest">
            {journeyAccess.isBlocked
              ? "TRILHA_TEMPORARIAMENTE_SUSPENSA"
              : "TRILHA_NÃO_MATRICULADA"}
          </CardTitle>
          <CardDescription className="mx-auto max-w-lg text-sm text-foreground/85">
            {journeyAccess.isBlocked
              ? journeyAccess.accessState?.blockReason ||
                "O acesso a esta trilha está suspenso individualmente. Suas demais trilhas pagas continuam liberadas normalmente."
              : `Esta aula de ${tech.name} pertence a uma trilha em que você ainda não está matriculado.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-3 pb-6">
          <Button
            asChild
            className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.2em]"
          >
            <Link to="/trilhas">EXPLORAR_TRILHAS</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-secondary/40 font-mono text-xs uppercase tracking-[0.18em] text-secondary"
          >
            <Link to="/home">VOLTAR_À_VISÃO_GERAL</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isLockedExtra) {
    return (
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="space-y-3 p-6 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-500/15 text-amber-300">
            <Lock className="size-7" />
          </div>
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl tracking-widest">
            AULA_MÓDULO_EXTRA_BLOQUEADA
          </CardTitle>
          <CardDescription className="mx-auto max-w-lg text-sm text-foreground/85">
            Esta aula pertence ao Módulo Especial ({tech.name}), disponível
            separadamente apenas após a conclusão integral (100%) do Bootcamp
            Principal.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center pb-6">
          <Button
            asChild
            className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.2em]"
          >
            <Link to={`/trilha/${tech.slug}`}>
              <ArrowLeft className="size-4" />
              VOLTAR_PARA_EMENTA
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const isCompleted = completedIds.includes(currentLesson.itemKey);
  const showOutline = headings.length >= 2;

  async function handleToggleComplete() {
    const nextIds = await syncToggleCompletedTopic({
      userId: user?.id,
      trackSlug: tech.slug,
      itemKey: currentLesson.itemKey,
      lessonId: currentLesson.lessonId,
      prevIds: completedIds,
    });
    setCompletedIds(nextIds);
    toast.success(
      isCompleted ? "CONCLUSÃO_REMOVIDA" : "AULA_MARCADA_COMO_CONCLUÍDA"
    );
  }

  function handleToggleBookmark() {
    const { bookmarked: nextState } = toggleBookmarkedLesson(user?.id, {
      trackSlug: tech.slug,
      trackName: tech.name,
      lessonSlug: currentLesson.lessonSlug,
      lessonTitle: currentLesson.title,
      moduleTitle: currentLesson.moduleTitle,
    });
    setBookmarked(nextState);
    toast.success(
      nextState
        ? "SALVA_PARA_REVISAR — ACESSE_NO_CTRL+K"
        : "REMOVIDA_DA_LISTA_DE_REVISÃO"
    );
  }

  function handleScrollToHeading(headingId) {
    const el = document.getElementById(headingId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />

      <CardHeader className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-secondary/40 bg-secondary/8 font-mono text-xs uppercase tracking-[0.2em] text-secondary hover:bg-secondary/18 hover:text-secondary"
          >
            <Link to={`/trilha/${tech.slug}`}>
              <ArrowLeft className="size-3.5" />
              VOLTAR_PARA_{tech.name.toUpperCase()}
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleToggleBookmark}
              aria-pressed={bookmarked}
              className={`h-8 font-mono text-xs uppercase tracking-[0.14em] ${
                bookmarked
                  ? "border-amber-400/70 bg-amber-500/18 text-amber-200 hover:bg-amber-500/25"
                  : "border-secondary/35 bg-black/40 text-muted-foreground hover:border-amber-400/50 hover:text-amber-200"
              }`}
            >
              <Bookmark
                className={`size-3.5 ${bookmarked ? "fill-amber-300 text-amber-300" : ""}`}
              />
              {bookmarked ? "SALVA_PARA_REVISAR" : "MARCAR_REVISÃO"}
            </Button>

            <Badge
              variant="outline"
              className="border-secondary/45 bg-secondary/10 font-mono text-xs uppercase tracking-[0.18em] text-secondary"
            >
              {currentLesson.moduleCode}
            </Badge>
            <Badge
              variant="outline"
              className="border-primary/45 bg-primary/10 font-mono text-xs uppercase tracking-[0.18em] text-primary"
            >
              AULA {String(currentIndex + 1).padStart(2, "0")} /{" "}
              {String(lessons.length).padStart(2, "0")}
            </Badge>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            <BookOpen className="size-3.5 text-secondary" />
            <span>
              {tech.name} // {currentLesson.moduleTitle}
            </span>
          </div>
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.1em] sm:text-4xl">
            {toTerminalTitle(currentLesson.title)}
          </CardTitle>
        </div>
      </CardHeader>

      <div className="ova-laser-line opacity-80" aria-hidden="true" />

      <CardContent className="space-y-8 p-6">
        <div
          className={
            showOutline
              ? "grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_240px]"
              : ""
          }
        >
          {/* Índice compacto em telas menores */}
          {showOutline && (
            <nav
              aria-label="Índice da aula"
              className="rounded-xl border border-secondary/25 bg-black/35 p-4 xl:hidden"
            >
              <div className="mb-2 flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-secondary">
                <ListTree className="size-3.5" />
                ÍNDICE // インデックス
              </div>
              <ul className="space-y-1.5 text-sm">
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                    <button
                      type="button"
                      onClick={() => handleScrollToHeading(h.id)}
                      className="text-left text-foreground/85 transition-colors hover:text-secondary"
                    >
                      {h.text}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="min-w-0">
            <LessonRenderer
              html={effectiveHtml}
              trackSlug={tech.slug}
              moduleId={currentLesson.moduleCode}
              lessonId={currentLesson.lessonId}
            />
          </div>

          {/* Índice lateral fixo (desktop amplo) */}
          {showOutline && (
            <aside
              aria-label="Índice lateral da aula"
              className="hidden xl:block"
            >
              <div className="sticky top-6 rounded-xl border border-secondary/25 bg-black/40 p-4">
                <div className="mb-3 flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-secondary">
                  <ListTree className="size-3.5" />
                  ÍNDICE // インデックス
                </div>
                <ul className="space-y-2 border-l border-secondary/25 pl-3 text-sm">
                  {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-2.5 text-xs" : ""}>
                      <button
                        type="button"
                        onClick={() => handleScrollToHeading(h.id)}
                        className="text-left text-foreground/80 transition-colors hover:text-secondary"
                      >
                        {h.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>

        {/* Rodapé de Conclusão e Navegação entre Aulas */}
        <div className="flex flex-col gap-3 border-t border-secondary/25 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {prevLesson ? (
              <Button
                asChild
                variant="outline"
                className="w-full border-secondary/40 bg-secondary/8 font-mono text-xs uppercase tracking-[0.18em] text-secondary hover:bg-secondary/18 sm:w-auto"
              >
                <Link to={`/trilha/${tech.slug}/aula/${prevLesson.lessonSlug}`}>
                  <ArrowLeft className="size-3.5" />
                  AULA_ANTERIOR
                </Link>
              </Button>
            ) : (
              <span className="font-mono text-xs tracking-widest text-muted-foreground/60">
                INÍCIO_DA_TRILHA
              </span>
            )}
          </div>

          <Button
            type="button"
            onClick={handleToggleComplete}
            aria-pressed={isCompleted}
            className={`font-mono text-xs font-bold uppercase tracking-[0.2em] ${
              isCompleted
                ? "border border-[#c4ff00]/65 bg-[#c4ff00]/16 text-[#c4ff00] hover:bg-[#c4ff00]/25"
                : "ova-btn-cyber"
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="size-4" />
            ) : (
              <Circle className="size-4" />
            )}
            {isCompleted ? "AULA_CONCLUÍDA" : "MARCAR_COMO_CONCLUÍDA"}
          </Button>

          <div>
            {nextLesson ? (
              <Button
                asChild
                variant="outline"
                className="w-full border-primary/50 bg-primary/10 font-mono text-xs uppercase tracking-[0.18em] text-primary hover:bg-primary/20 sm:w-auto"
              >
                <Link to={`/trilha/${tech.slug}/aula/${nextLesson.lessonSlug}`}>
                  PRÓXIMA_AULA
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                className="w-full border-[#c4ff00]/50 bg-[#c4ff00]/10 font-mono text-xs uppercase tracking-[0.18em] text-[#c4ff00] hover:bg-[#c4ff00]/20 sm:w-auto"
              >
                <Link to={`/trilha/${tech.slug}`}>CONCLUIR_TRILHA</Link>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
