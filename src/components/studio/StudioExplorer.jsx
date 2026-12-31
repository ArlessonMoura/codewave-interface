import { useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderPlus,
  ImagePlus,
  Layers,
  Orbit,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BlockIcon } from "@/components/BlockIcon";
import { BlockEditorForm } from "@/components/studio/BlockEditorForm";
import { JourneyEditorForm } from "@/components/studio/JourneyEditorForm";
import { ModuleEditorForm } from "@/components/studio/ModuleEditorForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_TRACK_BLOCKS } from "@/lib/blockIcons";
import { DEFAULT_JOURNEY } from "@/lib/journeyDefaults";
import { buildTrackSvgPrompt } from "@/lib/trackIconPrompt";

export function StudioExplorer({
  journeys = [DEFAULT_JOURNEY],
  activeJourneyId = null,
  onSelectJourney,
  onCreateJourney,
  onUpdateJourney,
  onDeleteJourney,
  tree,
  blocks = DEFAULT_TRACK_BLOCKS,
  selectedLessonId,
  onSelectLesson,
  onCreateBlock,
  onUpdateBlock,
  onReorderBlock,
  onDeleteBlock,
  onCreateTrack,
  onUpdateTrack,
  onReorderTrack,
  onDeleteTrack,
  onUploadTrackIcon,
  onUploadBlockIcon,
  onCreateModule,
  onUpdateModule,
  onReorderModule,
  onDeleteModule,
  onCreateLesson,
  onReorderLesson,
  onDeleteLesson,
}) {
  const safeJourneys =
    Array.isArray(journeys) && journeys.length > 0
      ? journeys
      : [DEFAULT_JOURNEY];
  const activeJourney =
    safeJourneys.find((j) => j.id === activeJourneyId) ?? safeJourneys[0];

  const safeBlocks =
    Array.isArray(blocks) && blocks.length > 0
      ? blocks
      : DEFAULT_TRACK_BLOCKS;

  const [expandedTracks, setExpandedTracks] = useState(() =>
    tree[0] ? [tree[0].id] : []
  );
  const [expandedModules, setExpandedModules] = useState(() =>
    tree[0]?.modules?.[0] ? [tree[0].modules[0].id] : []
  );

  // Formulários de jornada (criar / editar)
  const [showNewJourney, setShowNewJourney] = useState(false);
  const [showEditJourney, setShowEditJourney] = useState(false);

  // Formulários de bloco (criar / editar)
  const [showNewBlock, setShowNewBlock] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState(null);

  // Formulário de criação de nova trilha (card) com imagem
  const [showNewTrack, setShowNewTrack] = useState(false);
  const [newTrackName, setNewTrackName] = useState("");
  const [newTrackBlockId, setNewTrackBlockId] = useState(
    () => safeBlocks[0]?.id ?? ""
  );
  const [newTrackImg, setNewTrackImg] = useState("");
  const [uploadingNewIcon, setUploadingNewIcon] = useState(false);
  const newIconInputRef = useRef(null);

  // Formulário inline de edição de trilha (card: nome, bloco, imagem)
  const [editingTrackId, setEditingTrackId] = useState(null);
  const [editTrackName, setEditTrackName] = useState("");
  const [editTrackBlockId, setEditTrackBlockId] = useState("");
  const [editTrackImg, setEditTrackImg] = useState("");
  const [uploadingEditIcon, setUploadingEditIcon] = useState(false);
  const editIconInputRef = useRef(null);

  // Módulos (criar / editar)
  const [addingModuleTrackId, setAddingModuleTrackId] = useState(null);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [editingModuleKey, setEditingModuleKey] = useState(null);

  // Aulas (criar)
  const [addingLessonTarget, setAddingLessonTarget] = useState(null);
  const [newLessonTitle, setNewLessonTitle] = useState("");

  function toggleTrack(trackId) {
    setExpandedTracks((prev) =>
      prev.includes(trackId)
        ? prev.filter((id) => id !== trackId)
        : [...prev, trackId]
    );
  }

  function toggleModule(moduleId) {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  }

  function findBlockForTrack(track) {
    return (
      safeBlocks.find(
        (b) =>
          (track.blockId && b.id === track.blockId) ||
          b.slug === track.category ||
          b.name === track.block
      ) ?? safeBlocks[0]
    );
  }

  async function handleIconUpload(file, { mode }) {
    if (!file || !onUploadTrackIcon) return;
    if (mode === "new") setUploadingNewIcon(true);
    else setUploadingEditIcon(true);

    try {
      const url = await onUploadTrackIcon(file);
      if (url) {
        if (mode === "new") setNewTrackImg(url);
        else setEditTrackImg(url);
        toast.success("IMAGEM_DO_CARD_CARREGADA");
      }
    } catch (err) {
      toast.error(
        err?.message === "FORMATO_IMAGEM_INVÁLIDO"
          ? "USE_SVG_PNG_JPG_OU_WEBP"
          : err?.message === "IMAGEM_MUITO_GRANDE"
            ? "IMAGEM_DEVE_TER_NO_MÁXIMO_2MB"
            : "ERRO_AO_ENVIAR_IMAGEM"
      );
    } finally {
      if (mode === "new") {
        setUploadingNewIcon(false);
        if (newIconInputRef.current) newIconInputRef.current.value = "";
      } else {
        setUploadingEditIcon(false);
        if (editIconInputRef.current) editIconInputRef.current.value = "";
      }
    }
  }

  async function handleCopyAiPrompt({ name }) {
    const prompt = buildTrackSvgPrompt({ name });
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success(
        name?.trim()
          ? `PROMPT_SVG_COPIADO_PARA_${name.trim().toUpperCase()}`
          : "PROMPT_SVG_COPIADO — COLE_NA_SUA_IA"
      );
    } catch {
      toast.error("NÃO_FOI_POSSÍVEL_COPIAR_O_PROMPT");
    }
  }

  async function submitNewTrack(e) {
    e.preventDefault();
    if (!newTrackName.trim()) return;
    const chosenBlock =
      safeBlocks.find((b) => b.id === newTrackBlockId) ?? safeBlocks[0];
    const created = await onCreateTrack({
      name: newTrackName.trim(),
      blockId: chosenBlock?.id,
      block: chosenBlock?.name,
      img: newTrackImg,
    });
    if (created?.id) {
      setExpandedTracks((prev) => [...new Set([...prev, created.id])]);
    }
    setNewTrackName("");
    setNewTrackImg("");
    setShowNewTrack(false);
  }

  function openEditTrack(track) {
    const matchedBlock = findBlockForTrack(track);
    setEditingTrackId(track.id);
    setEditTrackName(track.name);
    setEditTrackBlockId(matchedBlock?.id ?? "");
    setEditTrackImg(track.img || "");
    setExpandedTracks((prev) => [...new Set([...prev, track.id])]);
  }

  async function submitEditTrack(e, trackId) {
    e.preventDefault();
    if (!editTrackName.trim() || !onUpdateTrack) return;
    const chosenBlock =
      safeBlocks.find((b) => b.id === editTrackBlockId) ?? safeBlocks[0];
    await onUpdateTrack(trackId, {
      name: editTrackName.trim(),
      blockId: chosenBlock?.id,
      block: chosenBlock?.name,
      img: editTrackImg,
    });
    setEditingTrackId(null);
  }

  async function submitNewModule(e, trackId) {
    e.preventDefault();
    if (!newModuleTitle.trim()) return;
    const created = await onCreateModule(trackId, {
      title: newModuleTitle.trim(),
    });
    if (created?.id) {
      setExpandedModules((prev) => [...new Set([...prev, created.id])]);
    }
    setNewModuleTitle("");
    setAddingModuleTrackId(null);
  }

  async function submitNewLesson(e, trackId, moduleId) {
    e.preventDefault();
    if (!newLessonTitle.trim()) return;
    await onCreateLesson(trackId, moduleId, { title: newLessonTitle.trim() });
    setNewLessonTitle("");
    setAddingLessonTarget(null);
  }

  return (
    <aside className="flex h-full flex-col border-r border-secondary/25 bg-[#090318]/90">
      {/* Seletor e Gestão de Jornadas / Cursos no topo do Explorador */}
      {(onCreateJourney || onSelectJourney) && (
        <div className="space-y-2 border-b border-primary/25 bg-black/45 px-3 py-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              <Orbit className="size-3.5" />
              TRILHA // ルート
            </span>
            <div className="flex items-center gap-1">
              {onUpdateJourney && activeJourney && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  title="Editar nome, descrição e patentes desta trilha"
                  aria-label="Editar trilha ativa"
                  onClick={() => {
                    setShowEditJourney((v) => !v);
                    setShowNewJourney(false);
                  }}
                  className="h-7 px-1.5 text-primary hover:bg-primary/15"
                >
                  <Pencil className="size-3.5" />
                </Button>
              )}
              {onCreateJourney && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowNewJourney((v) => !v);
                    setShowEditJourney(false);
                  }}
                  className="h-7 border-primary/45 bg-primary/10 px-2 font-mono text-[10px] uppercase text-primary hover:bg-primary/20"
                >
                  <Plus className="size-3" />
                  Trilha
                </Button>
              )}
            </div>
          </div>

          <select
            aria-label="Selecionar trilha no Studio"
            value={activeJourney?.id || ""}
            onChange={(e) => {
              setShowEditJourney(false);
              onSelectJourney?.(e.target.value);
            }}
            className="ova-input-hud h-9 w-full rounded-lg px-2.5 text-xs font-semibold text-foreground"
          >
            {safeJourneys.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name}
                {j.status === "draft" ? " [Rascunho]" : ""}
                {j.is_default ? " ★" : ""}
              </option>
            ))}
          </select>

          {showNewJourney && onCreateJourney && (
            <JourneyEditorForm
              mode="create"
              onCancel={() => setShowNewJourney(false)}
              onSubmit={async (payload) => {
                await onCreateJourney(payload);
                setShowNewJourney(false);
              }}
            />
          )}

          {showEditJourney && onUpdateJourney && activeJourney && (
            <JourneyEditorForm
              mode="edit"
              initialJourney={activeJourney}
              canDelete={safeJourneys.length > 1}
              onCancel={() => setShowEditJourney(false)}
              onDelete={
                onDeleteJourney
                  ? async (id) => {
                      await onDeleteJourney(id);
                      setShowEditJourney(false);
                    }
                  : undefined
              }
              onSubmit={async (payload) => {
                await onUpdateJourney(activeJourney.id, payload);
                setShowEditJourney(false);
              }}
            />
          )}
        </div>
      )}

      {/* Barra de ações de Blocos e Trilhas */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-secondary/20 px-3.5 py-2.5">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-secondary">
          EXPLORADOR
        </span>
        <div className="flex items-center gap-1.5">
          {onCreateBlock && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setShowNewBlock((v) => !v);
                setShowNewTrack(false);
              }}
              className="h-8 border-amber-400/45 bg-amber-500/10 px-2 font-mono text-[11px] uppercase text-amber-300 hover:bg-amber-500/20"
            >
              <Layers className="size-3.5" />
              + Bloco
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={safeBlocks.length === 0}
            onClick={() => {
              setShowNewTrack((v) => !v);
              setShowNewBlock(false);
              if (!newTrackBlockId && safeBlocks[0]?.id) {
                setNewTrackBlockId(safeBlocks[0].id);
              }
            }}
            className="h-8 border-secondary/45 bg-secondary/10 px-2 font-mono text-[11px] uppercase text-secondary hover:bg-secondary/20"
          >
            <Plus className="size-3.5" />
            Disciplina
          </Button>
        </div>
      </div>

      {showNewBlock && onCreateBlock && (
        <div className="border-b border-secondary/25 bg-black/45 p-3">
          <BlockEditorForm
            mode="create"
            onUploadIcon={onUploadBlockIcon || onUploadTrackIcon}
            onCancel={() => setShowNewBlock(false)}
            onSubmit={async (payload) => {
              const created = await onCreateBlock(payload);
              if (created?.id) {
                setNewTrackBlockId(created.id);
              }
              setShowNewBlock(false);
            }}
          />
        </div>
      )}

      {showNewTrack && (
        <form
          onSubmit={submitNewTrack}
          className="space-y-2.5 border-b border-secondary/25 bg-black/50 p-3"
        >
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-secondary">
            NOVA_DISCIPLINA
          </div>
          <Input
            placeholder="Nome da disciplina (ex.: Docker ou Algoritmos)"
            value={newTrackName}
            onChange={(e) => setNewTrackName(e.target.value)}
            className="ova-input-hud h-9 text-sm"
            required
          />
          <select
            value={newTrackBlockId || safeBlocks[0]?.id || ""}
            onChange={(e) => setNewTrackBlockId(e.target.value)}
            className="ova-input-hud h-9 w-full rounded-lg px-2.5 text-sm text-foreground"
          >
            {safeBlocks.map((b) => (
              <option key={b.id} value={b.id}>
                Bloco: {b.label}
              </option>
            ))}
          </select>

          <div className="space-y-2 rounded-lg border border-secondary/25 bg-black/35 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase text-secondary/90">
                Imagem do card
              </span>
              <input
                ref={newIconInputRef}
                type="file"
                accept="image/svg+xml,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleIconUpload(e.target.files?.[0], { mode: "new" })
                }
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploadingNewIcon}
                onClick={() => newIconInputRef.current?.click()}
                className="h-7 border-secondary/40 bg-secondary/10 px-2 font-mono text-[11px] uppercase text-secondary hover:bg-secondary/20"
              >
                <ImagePlus className="size-3.5" />
                {uploadingNewIcon ? "Enviando..." : "Escolher"}
              </Button>
            </div>

            {newTrackImg && (
              <div className="flex items-center justify-between gap-2 rounded border border-secondary/25 bg-black/45 p-1.5">
                <img
                  src={newTrackImg}
                  alt="Prévia do card"
                  className="size-10 rounded object-contain"
                />
                <span className="flex-1 truncate text-[11px] text-[#c4ff00]">
                  Imagem pronta
                </span>
                <button
                  type="button"
                  aria-label="Remover imagem"
                  onClick={() => setNewTrackImg("")}
                  className="rounded p-1 text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            )}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleCopyAiPrompt({ name: newTrackName })}
              className="h-8 w-full border-primary/45 bg-primary/10 px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-primary hover:bg-primary/20"
            >
              <Sparkles className="size-3.5" />
              Copiar prompt IA (SVG)
            </Button>
          </div>

          <div className="flex justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setShowNewTrack(false);
                setNewTrackImg("");
              }}
              className="h-8 text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={uploadingNewIcon}
              className="ova-btn-cyber h-8 font-mono text-xs uppercase"
            >
              Criar
            </Button>
          </div>
        </form>
      )}

      {/* Árvore Hierárquica: Blocos -> Trilhas -> Módulos -> Aulas */}
      <div className="flex-1 space-y-3 overflow-y-auto p-2.5">
        {blocks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-amber-400/35 bg-black/35 p-4 text-center text-xs text-muted-foreground">
            Esta trilha ainda não possui blocos. Clique em{" "}
            <strong className="text-amber-300">+ Bloco</strong> acima para criar
            o primeiro setor (ex.: Fundamentos, IA, Deploy).
          </div>
        ) : (
          safeBlocks.map((blockObj, blockIdx) => {
            const blockTracks = tree.filter(
              (t) =>
                (t.blockId && t.blockId === blockObj.id) ||
                t.category === blockObj.slug ||
                t.block === blockObj.name
            );
            const isEditingBlock = editingBlockId === blockObj.id;

            return (
              <div key={blockObj.id} className="space-y-1">
                <div className="group flex items-center justify-between gap-1 rounded-md px-2 py-1 hover:bg-amber-500/8">
                  <div className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300/95">
                    <BlockIcon
                      iconName={blockObj.icon_name}
                      iconUrl={blockObj.icon_url}
                      className="size-3.5 shrink-0 text-amber-300"
                    />
                    <span className="truncate">{blockObj.label}</span>
                    <span className="text-amber-300/70">
                      ({blockTracks.length})
                    </span>
                  </div>

                  {(onUpdateBlock || onReorderBlock) && (
                    <div className="flex shrink-0 items-center gap-0.5">
                      {onReorderBlock && blockIdx > 0 && (
                        <button
                          type="button"
                          title={`Subir bloco ${blockObj.name}`}
                          aria-label={`Subir bloco ${blockObj.name}`}
                          onClick={() => onReorderBlock(blockObj.id, "up")}
                          className="rounded p-1 text-muted-foreground hover:bg-amber-500/20 hover:text-amber-200"
                        >
                          <ArrowUp className="size-3" />
                        </button>
                      )}
                      {onReorderBlock && blockIdx < safeBlocks.length - 1 && (
                        <button
                          type="button"
                          title={`Descer bloco ${blockObj.name}`}
                          aria-label={`Descer bloco ${blockObj.name}`}
                          onClick={() => onReorderBlock(blockObj.id, "down")}
                          className="rounded p-1 text-muted-foreground hover:bg-amber-500/20 hover:text-amber-200"
                        >
                          <ArrowDown className="size-3" />
                        </button>
                      )}
                      {onUpdateBlock && (
                        <button
                          type="button"
                          title={`Editar bloco ${blockObj.name} e ícone`}
                          aria-label={`Editar bloco ${blockObj.name}`}
                          onClick={() =>
                            setEditingBlockId(
                              isEditingBlock ? null : blockObj.id
                            )
                          }
                          className="rounded p-1 text-muted-foreground hover:bg-amber-500/20 hover:text-amber-200"
                        >
                          <Pencil className="size-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {isEditingBlock && onUpdateBlock && (
                  <div className="px-1 pb-1">
                    <BlockEditorForm
                      mode="edit"
                      initialBlock={blockObj}
                      trackCount={blockTracks.length}
                      onUploadIcon={onUploadBlockIcon || onUploadTrackIcon}
                      onCancel={() => setEditingBlockId(null)}
                      onDelete={
                        onDeleteBlock
                          ? async (id) => {
                              await onDeleteBlock(id);
                              setEditingBlockId(null);
                            }
                          : undefined
                      }
                      onSubmit={async (payload) => {
                        await onUpdateBlock(blockObj.id, payload);
                        setEditingBlockId(null);
                      }}
                    />
                  </div>
                )}

                {blockTracks.length === 0 && !isEditingBlock && (
                  <p className="px-3 py-1 text-[11px] italic text-muted-foreground/75">
                    Nenhuma trilha neste bloco ainda.
                  </p>
                )}

                {blockTracks.map((track, trkIdx) => {
                  const isTrackOpen = expandedTracks.includes(track.id);
                  const isEditingTrack = editingTrackId === track.id;

                  return (
                    <div key={track.id} className="space-y-0.5">
                      <div className="group flex items-center justify-between rounded-md px-1.5 py-1 hover:bg-secondary/10">
                        <button
                          type="button"
                          onClick={() => toggleTrack(track.id)}
                          className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-sm font-medium text-foreground"
                        >
                          {isTrackOpen ? (
                            <ChevronDown className="size-4 shrink-0 text-secondary" />
                          ) : (
                            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                          )}
                          {track.img ? (
                            <img
                              src={track.img}
                              alt=""
                              className="size-4 shrink-0 object-contain"
                            />
                          ) : (
                            <Folder className="size-4 shrink-0 text-primary" />
                          )}
                          <span className="truncate">{track.name}</span>
                        </button>

                        <div className="flex items-center gap-0.5">
                          {onReorderTrack && trkIdx > 0 && (
                            <button
                              type="button"
                              title={`Subir trilha ${track.name}`}
                              aria-label={`Subir trilha ${track.name}`}
                              onClick={() => onReorderTrack(track.id, "up")}
                              className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-secondary/20 hover:text-secondary group-hover:opacity-100"
                            >
                              <ArrowUp className="size-3" />
                            </button>
                          )}
                          {onReorderTrack &&
                            trkIdx < blockTracks.length - 1 && (
                              <button
                                type="button"
                                title={`Descer trilha ${track.name}`}
                                aria-label={`Descer trilha ${track.name}`}
                                onClick={() => onReorderTrack(track.id, "down")}
                                className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-secondary/20 hover:text-secondary group-hover:opacity-100"
                              >
                                <ArrowDown className="size-3" />
                              </button>
                            )}
                          <button
                            type="button"
                            title={`Editar card e imagem de ${track.name}`}
                            aria-label={`Editar card ${track.name}`}
                            onClick={() => openEditTrack(track)}
                            className="rounded p-1 text-muted-foreground hover:bg-secondary/20 hover:text-secondary"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            title={`Novo módulo em ${track.name}`}
                            aria-label={`Novo módulo em ${track.name}`}
                            onClick={() => {
                              setExpandedTracks((prev) => [
                                ...new Set([...prev, track.id]),
                              ]);
                              setAddingModuleTrackId(track.id);
                            }}
                            className="rounded p-1 text-secondary/75 hover:bg-secondary/20 hover:text-secondary"
                          >
                            <FolderPlus className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      {isEditingTrack && (
                        <form
                          onSubmit={(e) => submitEditTrack(e, track.id)}
                          className="ml-2 space-y-2 rounded-lg border border-secondary/35 bg-black/55 p-2.5"
                        >
                          <Input
                            value={editTrackName}
                            onChange={(e) => setEditTrackName(e.target.value)}
                            placeholder="Nome da trilha"
                            className="ova-input-hud h-8 text-xs"
                            required
                          />
                          <select
                            value={editTrackBlockId}
                            onChange={(e) =>
                              setEditTrackBlockId(e.target.value)
                            }
                            className="ova-input-hud h-8 w-full rounded-md px-2 text-xs text-foreground"
                          >
                            {safeBlocks.map((b) => (
                              <option key={b.id} value={b.id}>
                                Bloco: {b.label}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-2 rounded border border-secondary/25 bg-black/40 p-1.5">
                            {editTrackImg ? (
                              <img
                                src={editTrackImg}
                                alt="Ícone atual"
                                className="size-9 shrink-0 rounded object-contain"
                              />
                            ) : (
                              <div className="flex size-9 shrink-0 items-center justify-center rounded border border-dashed border-secondary/35 text-[10px] text-muted-foreground">
                                Sem
                              </div>
                            )}
                            <input
                              ref={editIconInputRef}
                              type="file"
                              accept="image/svg+xml,image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handleIconUpload(e.target.files?.[0], {
                                  mode: "edit",
                                })
                              }
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={uploadingEditIcon}
                              onClick={() => editIconInputRef.current?.click()}
                              className="h-7 flex-1 border-secondary/40 bg-secondary/10 px-2 font-mono text-[11px] uppercase text-secondary"
                            >
                              <ImagePlus className="size-3" />
                              {uploadingEditIcon
                                ? "Enviando..."
                                : "Trocar imagem"}
                            </Button>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleCopyAiPrompt({ name: editTrackName })
                            }
                            className="h-7 w-full border-primary/45 bg-primary/10 px-2 font-mono text-[11px] uppercase tracking-[0.1em] text-primary hover:bg-primary/20"
                          >
                            <Sparkles className="size-3" />
                            Copiar prompt IA (SVG)
                          </Button>

                          <div className="flex items-center justify-between gap-1">
                            {onDeleteTrack ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setEditingTrackId(null);
                                  onDeleteTrack(track.id);
                                }}
                                className="h-7 px-2 text-xs text-red-300 hover:bg-destructive/15"
                              >
                                <Trash2 className="size-3" />
                                Arquivar
                              </Button>
                            ) : (
                              <span />
                            )}
                            <div className="flex gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingTrackId(null)}
                                className="h-7 px-2 text-xs"
                              >
                                Cancelar
                              </Button>
                              <Button
                                type="submit"
                                size="sm"
                                disabled={uploadingEditIcon}
                                className="ova-btn-cyber h-7 px-2 text-xs"
                              >
                                Salvar
                              </Button>
                            </div>
                          </div>
                        </form>
                      )}

                      {isTrackOpen && (
                        <div className="ml-3.5 space-y-1 border-l border-secondary/20 pl-2">
                          {addingModuleTrackId === track.id && (
                            <form
                              onSubmit={(e) => submitNewModule(e, track.id)}
                              className="space-y-1.5 rounded-md border border-secondary/30 bg-black/45 p-2"
                            >
                              <Input
                                placeholder="Título do módulo"
                                value={newModuleTitle}
                                onChange={(e) =>
                                  setNewModuleTitle(e.target.value)
                                }
                                className="ova-input-hud h-8 text-xs"
                                required
                              />
                              <div className="flex justify-end gap-1">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setAddingModuleTrackId(null)}
                                  className="h-7 px-2 text-xs"
                                >
                                  Cancelar
                                </Button>
                                <Button
                                  type="submit"
                                  size="sm"
                                  className="ova-btn-cyber h-7 px-2 text-xs"
                                >
                                  Salvar
                                </Button>
                              </div>
                            </form>
                          )}

                          {track.modules.map((mod, modIdx) => {
                            const isModOpen = expandedModules.includes(mod.id);
                            const modEditId = `${track.id}::${mod.id}`;
                            const isEditingMod = editingModuleKey === modEditId;
                            const isAddingLessonHere =
                              addingLessonTarget?.trackId === track.id &&
                              addingLessonTarget?.moduleId === mod.id;

                            return (
                              <div key={mod.id} className="space-y-0.5">
                                <div className="group flex items-center justify-between rounded-md px-1.5 py-1 hover:bg-secondary/8">
                                  <button
                                    type="button"
                                    onClick={() => toggleModule(mod.id)}
                                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-medium text-foreground/90"
                                  >
                                    {isModOpen ? (
                                      <ChevronDown className="size-3.5 shrink-0 text-secondary" />
                                    ) : (
                                      <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                                    )}
                                    <span className="truncate">{mod.title}</span>
                                  </button>

                                  <div className="flex shrink-0 items-center gap-0.5">
                                    {onReorderModule && modIdx > 0 && (
                                      <button
                                        type="button"
                                        title={`Subir módulo ${mod.title}`}
                                        aria-label={`Subir módulo ${mod.title}`}
                                        onClick={() =>
                                          onReorderModule(
                                            track.id,
                                            mod.id,
                                            "up"
                                          )
                                        }
                                        className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-secondary group-hover:opacity-100"
                                      >
                                        <ArrowUp className="size-3" />
                                      </button>
                                    )}
                                    {onReorderModule &&
                                      modIdx < track.modules.length - 1 && (
                                        <button
                                          type="button"
                                          title={`Descer módulo ${mod.title}`}
                                          aria-label={`Descer módulo ${mod.title}`}
                                          onClick={() =>
                                            onReorderModule(
                                              track.id,
                                              mod.id,
                                              "down"
                                            )
                                          }
                                          className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-secondary group-hover:opacity-100"
                                        >
                                          <ArrowDown className="size-3" />
                                        </button>
                                      )}
                                    {onUpdateModule && (
                                      <button
                                        type="button"
                                        title={`Editar módulo ${mod.title}`}
                                        aria-label={`Editar módulo ${mod.title}`}
                                        onClick={() =>
                                          setEditingModuleKey(
                                            isEditingMod ? null : modEditId
                                          )
                                        }
                                        className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-secondary group-hover:opacity-100"
                                      >
                                        <Pencil className="size-3" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      title={`Nova aula em ${mod.title}`}
                                      aria-label={`Nova aula em ${mod.title}`}
                                      onClick={() => {
                                        setExpandedModules((prev) => [
                                          ...new Set([...prev, mod.id]),
                                        ]);
                                        setAddingLessonTarget({
                                          trackId: track.id,
                                          moduleId: mod.id,
                                        });
                                      }}
                                      className="rounded p-1 text-secondary/75 hover:bg-secondary/20 hover:text-secondary"
                                    >
                                      <Plus className="size-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {isEditingMod && onUpdateModule && (
                                  <div className="py-1 pl-2">
                                    <ModuleEditorForm
                                      moduleItem={mod}
                                      onCancel={() => setEditingModuleKey(null)}
                                      onDelete={
                                        onDeleteModule
                                          ? async (id) => {
                                              await onDeleteModule(
                                                track.id,
                                                id
                                              );
                                              setEditingModuleKey(null);
                                            }
                                          : undefined
                                      }
                                      onSubmit={async (payload) => {
                                        await onUpdateModule(
                                          track.id,
                                          mod.id,
                                          payload
                                        );
                                        setEditingModuleKey(null);
                                      }}
                                    />
                                  </div>
                                )}

                                {isModOpen && (
                                  <div className="ml-3 space-y-0.5 border-l border-secondary/15 pl-2">
                                    {isAddingLessonHere && (
                                      <form
                                        onSubmit={(e) =>
                                          submitNewLesson(e, track.id, mod.id)
                                        }
                                        className="space-y-1.5 rounded-md border border-secondary/30 bg-black/45 p-2"
                                      >
                                        <Input
                                          placeholder="Título da nova aula"
                                          value={newLessonTitle}
                                          onChange={(e) =>
                                            setNewLessonTitle(e.target.value)
                                          }
                                          className="ova-input-hud h-8 text-xs"
                                          required
                                        />
                                        <div className="flex justify-end gap-1">
                                          <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                              setAddingLessonTarget(null)
                                            }
                                            className="h-7 px-2 text-xs"
                                          >
                                            Cancelar
                                          </Button>
                                          <Button
                                            type="submit"
                                            size="sm"
                                            className="ova-btn-cyber h-7 px-2 text-xs"
                                          >
                                            Criar
                                          </Button>
                                        </div>
                                      </form>
                                    )}

                                    {mod.lessons.map((lesson, lessonIdx) => {
                                      const active =
                                        lesson.id === selectedLessonId;
                                      return (
                                        <div
                                          key={lesson.id}
                                          className={`group flex items-center justify-between gap-1 rounded-md px-2 py-1.5 transition-colors ${
                                            active
                                              ? "border border-secondary/50 bg-secondary/18 text-secondary"
                                              : "text-foreground/85 hover:bg-white/5"
                                          }`}
                                        >
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onSelectLesson({
                                                track,
                                                module: mod,
                                                lesson,
                                              })
                                            }
                                            className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs"
                                          >
                                            <FileCode2 className="size-3.5 shrink-0 text-secondary" />
                                            <span className="truncate">
                                              {lesson.title}
                                            </span>
                                            <span
                                              title={
                                                lesson.status === "published"
                                                  ? "Publicada"
                                                  : "Rascunho"
                                              }
                                              className={`ml-auto size-2 shrink-0 rounded-full ${
                                                lesson.status === "published"
                                                  ? "bg-[#c4ff00]"
                                                  : "bg-amber-400"
                                              }`}
                                            />
                                          </button>

                                          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                                            {onReorderLesson &&
                                              lessonIdx > 0 && (
                                                <button
                                                  type="button"
                                                  title="Subir aula"
                                                  aria-label={`Subir aula ${lesson.title}`}
                                                  onClick={() =>
                                                    onReorderLesson(
                                                      track.id,
                                                      mod.id,
                                                      lesson.id,
                                                      "up"
                                                    )
                                                  }
                                                  className="rounded p-0.5 text-muted-foreground hover:text-secondary"
                                                >
                                                  <ArrowUp className="size-3" />
                                                </button>
                                              )}
                                            {onReorderLesson &&
                                              lessonIdx <
                                                mod.lessons.length - 1 && (
                                                <button
                                                  type="button"
                                                  title="Descer aula"
                                                  aria-label={`Descer aula ${lesson.title}`}
                                                  onClick={() =>
                                                    onReorderLesson(
                                                      track.id,
                                                      mod.id,
                                                      lesson.id,
                                                      "down"
                                                    )
                                                  }
                                                  className="rounded p-0.5 text-muted-foreground hover:text-secondary"
                                                >
                                                  <ArrowDown className="size-3" />
                                                </button>
                                              )}
                                            <button
                                              type="button"
                                              title="Excluir aula"
                                              aria-label={`Excluir aula ${lesson.title}`}
                                              onClick={() =>
                                                onDeleteLesson(
                                                  track.id,
                                                  mod.id,
                                                  lesson.id
                                                )
                                              }
                                              className="rounded p-0.5 text-muted-foreground hover:text-destructive"
                                            >
                                              <Trash2 className="size-3" />
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

StudioExplorer.propTypes = {
  journeys: PropTypes.array,
  activeJourneyId: PropTypes.string,
  onSelectJourney: PropTypes.func,
  onCreateJourney: PropTypes.func,
  onUpdateJourney: PropTypes.func,
  onDeleteJourney: PropTypes.func,
  tree: PropTypes.array.isRequired,
  blocks: PropTypes.array,
  selectedLessonId: PropTypes.string,
  onSelectLesson: PropTypes.func.isRequired,
  onCreateBlock: PropTypes.func,
  onUpdateBlock: PropTypes.func,
  onReorderBlock: PropTypes.func,
  onDeleteBlock: PropTypes.func,
  onCreateTrack: PropTypes.func.isRequired,
  onUpdateTrack: PropTypes.func,
  onReorderTrack: PropTypes.func,
  onDeleteTrack: PropTypes.func,
  onUploadTrackIcon: PropTypes.func,
  onUploadBlockIcon: PropTypes.func,
  onCreateModule: PropTypes.func.isRequired,
  onUpdateModule: PropTypes.func,
  onReorderModule: PropTypes.func,
  onDeleteModule: PropTypes.func,
  onCreateLesson: PropTypes.func.isRequired,
  onReorderLesson: PropTypes.func,
  onDeleteLesson: PropTypes.func.isRequired,
};
