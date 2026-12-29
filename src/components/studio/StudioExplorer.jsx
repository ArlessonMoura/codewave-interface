import { useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderPlus,
  ImagePlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildTrackSvgPrompt } from "@/lib/trackIconPrompt";

const BLOCKS = ["Fundamentos", "Front-end", "Back-end", "Especial"];

export function StudioExplorer({
  tree,
  selectedLessonId,
  onSelectLesson,
  onCreateTrack,
  onUpdateTrack,
  onDeleteTrack,
  onUploadTrackIcon,
  onCreateModule,
  onCreateLesson,
  onDeleteLesson,
}) {
  const [expandedTracks, setExpandedTracks] = useState(() =>
    tree[0] ? [tree[0].id] : []
  );
  const [expandedModules, setExpandedModules] = useState(() =>
    tree[0]?.modules?.[0] ? [tree[0].modules[0].id] : []
  );

  // Formulário de criação de nova trilha (card) com imagem
  const [showNewTrack, setShowNewTrack] = useState(false);
  const [newTrackName, setNewTrackName] = useState("");
  const [newTrackBlock, setNewTrackBlock] = useState("Fundamentos");
  const [newTrackImg, setNewTrackImg] = useState("");
  const [uploadingNewIcon, setUploadingNewIcon] = useState(false);
  const newIconInputRef = useRef(null);

  // Formulário inline de edição de trilha (card: nome, bloco, imagem)
  const [editingTrackId, setEditingTrackId] = useState(null);
  const [editTrackName, setEditTrackName] = useState("");
  const [editTrackBlock, setEditTrackBlock] = useState("Fundamentos");
  const [editTrackImg, setEditTrackImg] = useState("");
  const [uploadingEditIcon, setUploadingEditIcon] = useState(false);
  const editIconInputRef = useRef(null);

  const [addingModuleTrackId, setAddingModuleTrackId] = useState(null);
  const [newModuleTitle, setNewModuleTitle] = useState("");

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

  async function handleCopyAiPrompt({ name, block }) {
    const prompt = buildTrackSvgPrompt({ name, block });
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
    const created = await onCreateTrack({
      name: newTrackName.trim(),
      block: newTrackBlock,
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
    setEditingTrackId(track.id);
    setEditTrackName(track.name);
    setEditTrackBlock(track.block);
    setEditTrackImg(track.img || "");
    setExpandedTracks((prev) => [...new Set([...prev, track.id])]);
  }

  async function submitEditTrack(e, trackId) {
    e.preventDefault();
    if (!editTrackName.trim() || !onUpdateTrack) return;
    await onUpdateTrack(trackId, {
      name: editTrackName.trim(),
      block: editTrackBlock,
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
      <div className="flex items-center justify-between gap-2 border-b border-secondary/20 px-3.5 py-3">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-secondary">
          EXPLORADOR_DE_AULAS
        </span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setShowNewTrack((v) => !v)}
          className="h-8 border-secondary/45 bg-secondary/10 px-2.5 font-mono text-xs uppercase text-secondary hover:bg-secondary/20"
        >
          <Plus className="size-3.5" />
          Trilha
        </Button>
      </div>

      {showNewTrack && (
        <form
          onSubmit={submitNewTrack}
          className="space-y-2.5 border-b border-secondary/25 bg-black/50 p-3"
        >
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-secondary">
            NOVO_CARD_DE_TECNOLOGIA
          </div>
          <Input
            placeholder="Nome da tecnologia (ex.: Docker)"
            value={newTrackName}
            onChange={(e) => setNewTrackName(e.target.value)}
            className="ova-input-hud h-9 text-sm"
            required
          />
          <select
            value={newTrackBlock}
            onChange={(e) => setNewTrackBlock(e.target.value)}
            className="ova-input-hud h-9 w-full rounded-lg px-2.5 text-sm text-foreground"
          >
            {BLOCKS.map((b) => (
              <option key={b} value={b}>
                Bloco: {b}
              </option>
            ))}
          </select>

          {/* Upload da imagem do card (PC/Dispositivo) */}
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
              onClick={() =>
                handleCopyAiPrompt({
                  name: newTrackName,
                  block: newTrackBlock,
                })
              }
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

      <div className="flex-1 space-y-3 overflow-y-auto p-2.5">
        {BLOCKS.map((blockName) => {
          const blockTracks = tree.filter((t) => t.block === blockName);
          if (blockTracks.length === 0) return null;

          return (
            <div key={blockName} className="space-y-1">
              <div className="px-2 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300/90">
                {blockName} ({blockTracks.length})
              </div>

              {blockTracks.map((track) => {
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
                          value={editTrackBlock}
                          onChange={(e) => setEditTrackBlock(e.target.value)}
                          className="ova-input-hud h-8 w-full rounded-md px-2 text-xs text-foreground"
                        >
                          {BLOCKS.map((b) => (
                            <option key={b} value={b}>
                              Bloco: {b}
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
                            {uploadingEditIcon ? "Enviando..." : "Trocar imagem"}
                          </Button>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleCopyAiPrompt({
                              name: editTrackName,
                              block: editTrackBlock,
                            })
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
                              onChange={(e) => setNewModuleTitle(e.target.value)}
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

                        {track.modules.map((mod) => {
                          const isModOpen = expandedModules.includes(mod.id);
                          const isAddingLessonHere =
                            addingLessonTarget?.trackId === track.id &&
                            addingLessonTarget?.moduleId === mod.id;

                          return (
                            <div key={mod.id} className="space-y-0.5">
                              <div className="flex items-center justify-between rounded-md px-1.5 py-1 hover:bg-secondary/8">
                                <button
                                  type="button"
                                  onClick={() => toggleModule(mod.id)}
                                  className="flex flex-1 items-center gap-1.5 text-left text-xs font-medium text-foreground/90"
                                >
                                  {isModOpen ? (
                                    <ChevronDown className="size-3.5 shrink-0 text-secondary" />
                                  ) : (
                                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                                  )}
                                  <span className="truncate">{mod.title}</span>
                                </button>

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

                                  {mod.lessons.map((lesson) => {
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
                                          className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                                        >
                                          <Trash2 className="size-3" />
                                        </button>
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
        })}
      </div>
    </aside>
  );
}

StudioExplorer.propTypes = {
  tree: PropTypes.array.isRequired,
  selectedLessonId: PropTypes.string,
  onSelectLesson: PropTypes.func.isRequired,
  onCreateTrack: PropTypes.func.isRequired,
  onUpdateTrack: PropTypes.func,
  onDeleteTrack: PropTypes.func,
  onUploadTrackIcon: PropTypes.func,
  onCreateModule: PropTypes.func.isRequired,
  onCreateLesson: PropTypes.func.isRequired,
  onDeleteLesson: PropTypes.func.isRequired,
};
