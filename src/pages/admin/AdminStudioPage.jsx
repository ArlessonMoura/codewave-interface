import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  PanelLeft,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { LessonLivePreview } from "@/components/studio/LessonLivePreview";
import { RichLessonEditor } from "@/components/studio/RichLessonEditor";
import { StudioExplorer } from "@/components/studio/StudioExplorer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { studioService } from "@/services/studioService";

export default function AdminStudioPage() {
  const { isDevPreview } = useAuth();
  const [journeys, setJourneys] = useState([]);
  const [activeJourneyId, setActiveJourneyId] = useState(null);
  const [tree, setTree] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [source, setSource] = useState("local");
  const [selected, setSelected] = useState(null);

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonJson, setLessonJson] = useState(null);
  const [lessonHtml, setLessonHtml] = useState("");
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showExplorer, setShowExplorer] = useState(true);
  const [showPreview, setShowPreview] = useState(true);

  const openLessonContent = useCallback(
    async ({ track, module: mod, lesson }) => {
      setSelected({ track, module: mod, lesson });
      setLessonTitle(lesson.title);
      setIsDirty(false);

      if (isDevPreview || lesson.content_html !== undefined) {
        setLessonJson(lesson.content_json ?? null);
        setLessonHtml(lesson.content_html ?? "");
        return;
      }

      setLoadingLesson(true);
      try {
        const fetched = await studioService.loadLessonContent(lesson.id, {
          isDevPreview,
        });
        const loadedHtml = fetched?.content_html ?? "";
        const loadedJson = fetched?.content_json ?? null;
        setLessonJson(loadedJson);
        setLessonHtml(loadedHtml);
        setSelected((prev) =>
          prev && prev.lesson.id === lesson.id
            ? {
                ...prev,
                lesson: {
                  ...prev.lesson,
                  content_json: loadedJson,
                  content_html: loadedHtml,
                },
              }
            : prev
        );
      } catch {
        toast.error("ERRO_AO_CARREGAR_CONTEÚDO_DA_AULA");
      } finally {
        setLoadingLesson(false);
      }
    },
    [isDevPreview]
  );

  useEffect(() => {
    let active = true;
    studioService
      .loadTree({ isDevPreview })
      .then(
        ({
          journeys: loadedJourneys,
          tree: loadedTree,
          blocks: loadedBlocks,
          source: src,
        }) => {
          if (!active) return;
          const safeJourneys = Array.isArray(loadedJourneys)
            ? loadedJourneys
            : [];
          const defaultJourney =
            safeJourneys.find((j) => j.is_default) ?? safeJourneys[0] ?? null;

          setJourneys(safeJourneys);
          setActiveJourneyId(defaultJourney?.id ?? null);
          setTree(loadedTree);
          setBlocks(Array.isArray(loadedBlocks) ? loadedBlocks : []);
          setSource(src);

          const firstTrack = loadedTree.find(
            (t) => !defaultJourney || t.journeyId === defaultJourney.id
          );
          const firstMod = firstTrack?.modules?.[0];
          const firstLesson = firstMod?.lessons?.[0];
          if (firstTrack && firstMod && firstLesson) {
            openLessonContent({
              track: firstTrack,
              module: firstMod,
              lesson: firstLesson,
            });
          }
        }
      );
    return () => {
      active = false;
    };
  }, [isDevPreview, openLessonContent]);

  const activeJourneyBlocks = useMemo(() => {
    if (!activeJourneyId) return blocks;
    return blocks
      .filter((b) => b.journey_id === activeJourneyId)
      .sort((a, b) => a.order_index - b.order_index);
  }, [blocks, activeJourneyId]);

  const activeJourneyTree = useMemo(() => {
    if (!activeJourneyId) return tree;
    return tree.filter((t) => t.journeyId === activeJourneyId);
  }, [tree, activeJourneyId]);

  function handleSelectJourney(nextId) {
    setActiveJourneyId(nextId);
    const firstTrack = tree.find((t) => t.journeyId === nextId);
    const firstMod = firstTrack?.modules?.[0];
    const firstLesson = firstMod?.lessons?.[0];
    if (firstTrack && firstMod && firstLesson) {
      openLessonContent({
        track: firstTrack,
        module: firstMod,
        lesson: firstLesson,
      });
    } else {
      setSelected(null);
      setLessonTitle("");
      setLessonHtml("");
    }
  }

  function handleSelectLesson(payload) {
    openLessonContent(payload);
  }

  const handlePersist = useCallback(
    async (status) => {
      if (!selected) return;
      if (!lessonTitle.trim()) {
        toast.error("INFORME_O_TÍTULO_DA_AULA");
        return;
      }
      setSaving(true);
      try {
        const { tree: nextTree, cleanHtml } = await studioService.saveLesson(
          tree,
          {
            trackId: selected.track.id,
            moduleId: selected.module.id,
            lessonId: selected.lesson.id,
            title: lessonTitle,
            contentJson: lessonJson,
            contentHtml: lessonHtml,
            status,
          },
          { isDevPreview }
        );
        setTree(nextTree);
        setLessonHtml(cleanHtml);
        setSelected((prev) =>
          prev
            ? {
                ...prev,
                lesson: {
                  ...prev.lesson,
                  title: lessonTitle.trim(),
                  content_html: cleanHtml,
                  status,
                },
              }
            : null
        );
        setIsDirty(false);
        toast.success(
          status === "published"
            ? "AULA_PUBLICADA_E_SINCRONIZADA!"
            : "RASCUNHO_SALVO"
        );
      } catch {
        toast.error("ERRO_AO_SALVAR_AULA");
      } finally {
        setSaving(false);
      }
    },
    [selected, lessonTitle, lessonJson, lessonHtml, tree, isDevPreview]
  );

  // Atalho Ctrl+S / Cmd+S do Studio Code Wave
  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handlePersist(selected?.lesson?.status || "draft");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePersist, selected]);

  // ---------------- HANDLERS DE JORNADA ----------------

  async function handleCreateJourney(payload) {
    try {
      const { journeys: nextJourneys, created } =
        await studioService.createJourney(journeys, payload, { isDevPreview });
      setJourneys(nextJourneys);
      setActiveJourneyId(created.id);
      setSelected(null);
      setLessonTitle("");
      setLessonHtml("");
      toast.success(`TRILHA_${created.name.toUpperCase()}_CRIADA`);
      return created;
    } catch {
      toast.error("ERRO_AO_CRIAR_TRILHA");
      return null;
    }
  }

  async function handleUpdateJourney(journeyId, payload) {
    try {
      const nextJourneys = await studioService.updateJourney(
        journeys,
        journeyId,
        payload,
        { isDevPreview }
      );
      setJourneys(nextJourneys);
      toast.success("TRILHA_ATUALIZADA");
    } catch {
      toast.error("ERRO_AO_ATUALIZAR_TRILHA");
    }
  }

  async function handleDeleteJourney(journeyId) {
    try {
      const nextJourneys = await studioService.deleteJourney(
        journeys,
        journeyId,
        { isDevPreview }
      );
      setJourneys(nextJourneys);
      const nextActive = nextJourneys[0]?.id ?? null;
      handleSelectJourney(nextActive);
      toast.success("TRILHA_ARQUIVADA");
    } catch (err) {
      toast.error(
        err?.message === "ÚLTIMA_JORNADA_ATIVA"
          ? "MANTENHA_AO_MENOS_UMA_TRILHA_ATIVA"
          : "ERRO_AO_ARQUIVAR_TRILHA"
      );
    }
  }

  // ---------------- HANDLERS DE BLOCOS ----------------

  async function handleCreateBlock(payload) {
    try {
      const { blocks: nextBlocks, created } = await studioService.createBlock(
        blocks,
        { ...payload, journeyId: activeJourneyId },
        { isDevPreview }
      );
      setBlocks(nextBlocks);
      toast.success(`BLOCO_${created.name.toUpperCase()}_CRIADO`);
      return created;
    } catch {
      toast.error("ERRO_AO_CRIAR_BLOCO");
      return null;
    }
  }

  async function handleUpdateBlock(blockId, payload) {
    try {
      const { blocks: nextBlocks, tree: nextTree } =
        await studioService.updateBlock(blocks, tree, blockId, payload, {
          isDevPreview,
        });
      setBlocks(nextBlocks);
      setTree(nextTree);
      toast.success("BLOCO_ATUALIZADO");
    } catch {
      toast.error("ERRO_AO_ATUALIZAR_BLOCO");
    }
  }

  async function handleReorderBlock(blockId, direction) {
    try {
      const nextBlocks = await studioService.reorderBlock(
        blocks,
        blockId,
        direction,
        { isDevPreview }
      );
      setBlocks(nextBlocks);
      toast.success("ORDEM_DOS_BLOCOS_ATUALIZADA");
    } catch {
      toast.error("ERRO_AO_REORDENAR_BLOCOS");
    }
  }

  async function handleDeleteBlock(blockId) {
    try {
      const nextBlocks = await studioService.deleteBlock(
        blocks,
        tree,
        blockId,
        { isDevPreview }
      );
      setBlocks(nextBlocks);
      toast.success("BLOCO_ARQUIVADO");
    } catch (err) {
      toast.error(
        err?.message === "BLOCO_COM_TRILHAS"
          ? "MOVA_OU_ARQUIVE_AS_TRILHAS_DO_BLOCO_ANTES"
          : "ERRO_AO_ARQUIVAR_BLOCO"
      );
    }
  }

  // ---------------- HANDLERS DE TRILHAS ----------------

  async function handleCreateTrack(payload) {
    const { tree: nextTree, created } = await studioService.createTrack(
      tree,
      {
        ...payload,
        journeyId: activeJourneyId,
        blocks: activeJourneyBlocks,
      },
      { isDevPreview }
    );
    setTree(nextTree);
    toast.success(`TRILHA_${created.name.toUpperCase()}_CRIADA`);
    return created;
  }

  async function handleUpdateTrack(trackId, payload) {
    const nextTree = await studioService.updateTrack(
      tree,
      trackId,
      { ...payload, blocks: activeJourneyBlocks },
      { isDevPreview }
    );
    setTree(nextTree);
    toast.success("CARD_DA_TRILHA_ATUALIZADO");
  }

  async function handleReorderTrack(trackId, direction) {
    const nextTree = await studioService.reorderTrack(
      tree,
      trackId,
      direction,
      { isDevPreview }
    );
    setTree(nextTree);
    toast.success("ORDEM_DAS_TRILHAS_ATUALIZADA");
  }

  async function handleDeleteTrack(trackId) {
    const nextTree = await studioService.deleteTrack(tree, trackId, {
      isDevPreview,
    });
    setTree(nextTree);
    if (selected?.track?.id === trackId) {
      setSelected(null);
      setLessonTitle("");
      setLessonHtml("");
    }
    toast.success("TRILHA_ARQUIVADA");
  }

  // ---------------- HANDLERS DE MÓDULOS ----------------

  async function handleCreateModule(trackId, payload) {
    const { tree: nextTree, created } = await studioService.createModule(
      tree,
      trackId,
      payload,
      { isDevPreview }
    );
    setTree(nextTree);
    toast.success("MÓDULO_CRIADO");
    return created;
  }

  async function handleUpdateModule(trackId, moduleId, payload) {
    try {
      const nextTree = await studioService.updateModule(
        tree,
        trackId,
        moduleId,
        payload,
        { isDevPreview }
      );
      setTree(nextTree);
      toast.success("MÓDULO_ATUALIZADO");
    } catch {
      toast.error("ERRO_AO_ATUALIZAR_MÓDULO");
    }
  }

  async function handleReorderModule(trackId, moduleId, direction) {
    try {
      const nextTree = await studioService.reorderModule(
        tree,
        trackId,
        moduleId,
        direction,
        { isDevPreview }
      );
      setTree(nextTree);
      toast.success("ORDEM_DOS_MÓDULOS_ATUALIZADA");
    } catch {
      toast.error("ERRO_AO_REORDENAR_MÓDULOS");
    }
  }

  async function handleDeleteModule(trackId, moduleId) {
    try {
      const nextTree = await studioService.deleteModule(
        tree,
        trackId,
        moduleId,
        { isDevPreview }
      );
      setTree(nextTree);
      if (selected?.module?.id === moduleId) {
        setSelected(null);
        setLessonTitle("");
        setLessonHtml("");
      }
      toast.success("MÓDULO_ARQUIVADO");
    } catch {
      toast.error("ERRO_AO_ARQUIVAR_MÓDULO");
    }
  }

  // ---------------- HANDLERS DE AULAS ----------------

  async function handleCreateLesson(trackId, moduleId, payload) {
    const { tree: nextTree, created } = await studioService.createLesson(
      tree,
      trackId,
      moduleId,
      payload,
      { isDevPreview }
    );
    setTree(nextTree);
    const parentTrack = nextTree.find((t) => t.id === trackId);
    const parentMod = parentTrack?.modules?.find((m) => m.id === moduleId);
    if (parentTrack && parentMod) {
      handleSelectLesson({
        track: parentTrack,
        module: parentMod,
        lesson: created,
      });
    }
    toast.success("NOVA_AULA_CRIADA");
  }

  async function handleReorderLesson(trackId, moduleId, lessonId, direction) {
    try {
      const nextTree = await studioService.reorderLesson(
        tree,
        trackId,
        moduleId,
        lessonId,
        direction,
        { isDevPreview }
      );
      setTree(nextTree);
      toast.success("ORDEM_DAS_AULAS_ATUALIZADA");
    } catch {
      toast.error("ERRO_AO_REORDENAR_AULAS");
    }
  }

  async function handleDeleteLesson(trackId, moduleId, lessonId) {
    const nextTree = await studioService.deleteLesson(
      tree,
      trackId,
      moduleId,
      lessonId,
      { isDevPreview }
    );
    setTree(nextTree);
    if (selected?.lesson?.id === lessonId) {
      setSelected(null);
      setLessonTitle("");
      setLessonHtml("");
    }
    toast.success("AULA_REMOVIDA");
  }

  return (
    <div className="ova-glass-panel ova-hud-frame flex min-h-[78vh] flex-col overflow-hidden rounded-2xl">
      <div className="ova-hazard-strip" aria-hidden="true" />

      {/* Cabeçalho HUD + Barra Superior do Studio Code Wave */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-secondary/25 bg-black/35 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="space-y-0.5 pr-2">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-secondary/85">
              <span className="ova-led size-1.5 text-secondary" />
              <span>STD.05 // スタジオ</span>
            </div>
            <h1 className="ova-chromatic-title ova-cursor font-mono text-xl font-bold tracking-[0.12em] sm:text-2xl">
              STUDIO_CODE_WAVE
            </h1>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowExplorer((v) => !v)}
            className="h-9 border-secondary/35 bg-black/40 font-mono text-xs text-secondary hover:bg-secondary/15"
          >
            <PanelLeft className="size-4" />
            Explorador
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowPreview((v) => !v)}
            className="h-9 border-secondary/35 bg-black/40 font-mono text-xs text-secondary hover:bg-secondary/15"
          >
            <Eye className="size-4" />
            Prévia
          </Button>

          {selected && (
            <div className="flex items-center gap-2 rounded-md border border-secondary/30 bg-secondary/10 px-3 py-1.5 font-mono text-xs text-foreground">
              <span className="text-secondary">{selected.track.name}</span>
              <span className="text-primary">/</span>
              <span className="max-w-44 truncate">{selected.lesson.title}</span>
              {isDirty && (
                <span title="Alterações não salvas" className="text-amber-300">
                  ●
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selected && (
            <Badge
              variant="outline"
              className={
                selected.lesson.status === "published"
                  ? "border-[#c4ff00]/60 bg-[#c4ff00]/15 font-mono text-xs uppercase text-[#c4ff00]"
                  : "border-amber-400/60 bg-amber-500/15 font-mono text-xs uppercase text-amber-300"
              }
            >
              {selected.lesson.status === "published"
                ? "Publicada"
                : "Rascunho"}
            </Badge>
          )}

          <Button
            type="button"
            disabled={!selected || saving}
            variant="outline"
            onClick={() => handlePersist("draft")}
            className="h-10 border-secondary/45 bg-secondary/10 px-4 font-mono text-xs font-bold uppercase text-secondary hover:bg-secondary/20"
          >
            <Save className="size-4" />
            SALVAR_RASCUNHO
          </Button>

          <Button
            type="button"
            disabled={!selected || saving}
            onClick={() => handlePersist("published")}
            className="ova-btn-cyber h-10 px-4 font-mono text-xs font-bold uppercase tracking-[0.14em]"
          >
            <CheckCircle2 className="size-4" />
            {saving ? "SINCRONIZANDO..." : "PUBLICAR_AULA"}
          </Button>
        </div>
      </div>

      {/* Área 3 Painéis do Studio Code Wave */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
        {showExplorer && (
          <div className="max-h-[70vh] overflow-hidden lg:col-span-3 lg:max-h-none">
            <StudioExplorer
              journeys={journeys}
              activeJourneyId={activeJourneyId}
              onSelectJourney={handleSelectJourney}
              onCreateJourney={handleCreateJourney}
              onUpdateJourney={handleUpdateJourney}
              onDeleteJourney={handleDeleteJourney}
              tree={activeJourneyTree}
              blocks={activeJourneyBlocks}
              selectedLessonId={selected?.lesson?.id}
              onSelectLesson={handleSelectLesson}
              onCreateBlock={handleCreateBlock}
              onUpdateBlock={handleUpdateBlock}
              onReorderBlock={handleReorderBlock}
              onDeleteBlock={handleDeleteBlock}
              onCreateTrack={handleCreateTrack}
              onUpdateTrack={handleUpdateTrack}
              onReorderTrack={handleReorderTrack}
              onDeleteTrack={handleDeleteTrack}
              onUploadTrackIcon={(file) =>
                studioService.uploadTrackIcon(file, {
                  isDevPreview,
                  folder: "cards",
                })
              }
              onUploadBlockIcon={(file) =>
                studioService.uploadTrackIcon(file, {
                  isDevPreview,
                  folder: "blocks",
                })
              }
              onCreateModule={handleCreateModule}
              onUpdateModule={handleUpdateModule}
              onReorderModule={handleReorderModule}
              onDeleteModule={handleDeleteModule}
              onCreateLesson={handleCreateLesson}
              onReorderLesson={handleReorderLesson}
              onDeleteLesson={handleDeleteLesson}
            />
          </div>
        )}

        <div
          className={`flex flex-col ${
            showExplorer && showPreview
              ? "lg:col-span-5"
              : showExplorer || showPreview
                ? "lg:col-span-9"
                : "lg:col-span-12"
          }`}
        >
          {selected ? (
            <>
              <div className="border-b border-secondary/20 bg-black/35 px-4 py-3">
                <Input
                  aria-label="Título da aula"
                  value={lessonTitle}
                  onChange={(e) => {
                    setLessonTitle(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="Título da aula..."
                  className="ova-input-hud h-11 font-mono text-lg font-bold text-foreground"
                />
              </div>

              <div className="flex-1">
                {loadingLesson ? (
                  <div className="flex h-64 items-center justify-center font-mono text-sm uppercase tracking-[0.2em] text-secondary">
                    CARREGANDO_CONTEÚDO_DA_AULA...
                  </div>
                ) : (
                  <RichLessonEditor
                    lessonKey={`${selected.lesson.id}-${lessonHtml.length > 0 ? "loaded" : "empty"}`}
                    initialHtml={lessonHtml}
                    onChange={({ json, html }) => {
                      setLessonJson(json);
                      setLessonHtml(html);
                      setIsDirty(true);
                    }}
                    onUploadImage={(file) =>
                      studioService.uploadLessonMedia(file, { isDevPreview })
                    }
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
              <Sparkles className="size-8 text-secondary" />
              <p className="font-mono text-base uppercase tracking-[0.18em] text-foreground">
                SELECIONE_OU_CRIE_UMA_AULA_NO_EXPLORADOR
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                Use o seletor de Trilhas no topo do Explorador para alternar ou
                criar novas trilhas, configurar patentes, blocos, disciplinas,
                módulos e publicar aulas.
              </p>
            </div>
          )}
        </div>

        {showPreview && (
          <div className="max-h-[70vh] overflow-hidden lg:col-span-4 lg:max-h-none">
            <LessonLivePreview html={lessonHtml} lessonTitle={lessonTitle} />
          </div>
        )}
      </div>

      {/* Barra de Status do Studio Code Wave */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-secondary/25 bg-[#060212] px-4 py-1.5 font-mono text-xs text-muted-foreground">
        <span>
          STUDIO_CODE_WAVE // スタジオ // ORIGEM:{" "}
          <strong className="text-secondary">
            {source === "supabase" ? "BANCO DE DADOS" : "SINCRONIA LOCAL (DEV)"}
          </strong>
        </span>
        <span>
          Atalho: Ctrl+S salvar • {lessonHtml.length} caracteres HTML • CSS
          canônico .cw-lesson-prose
        </span>
      </div>
    </div>
  );
}
