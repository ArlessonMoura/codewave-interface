import { useState } from "react";
import PropTypes from "prop-types";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Formulário inline no Studio para editar todos os campos de um Módulo:
 * título, meta/duração, tag, descrição, enunciado de projeto prático,
 * flag projeto em grupo e status (publicado/rascunho).
 */
export function ModuleEditorForm({
  moduleItem,
  onSubmit,
  onCancel,
  onDelete,
}) {
  const [title, setTitle] = useState(moduleItem?.title ?? "");
  const [meta, setMeta] = useState(moduleItem?.meta ?? "");
  const [tag, setTag] = useState(moduleItem?.tag ?? "");
  const [desc, setDesc] = useState(moduleItem?.desc ?? "");
  const [project, setProject] = useState(moduleItem?.project ?? "");
  const [isGroupProject, setIsGroupProject] = useState(
    Boolean(moduleItem?.isGroupProject)
  );
  const [status, setStatus] = useState(moduleItem?.status ?? "published");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    await onSubmit({
      title: title.trim(),
      meta: meta.trim(),
      tag: tag.trim(),
      desc: desc.trim(),
      project: project.trim(),
      isGroupProject,
      status,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2 rounded-lg border border-secondary/40 bg-black/60 p-2.5"
    >
      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
        EDITAR_MÓDULO
      </div>

      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título do módulo *"
        className="ova-input-hud h-8 text-xs"
        required
      />

      <div className="grid grid-cols-2 gap-1.5">
        <Input
          value={meta}
          onChange={(e) => setMeta(e.target.value)}
          placeholder="Meta (ex.: Semana 1–2)"
          className="ova-input-hud h-8 text-xs"
        />
        <Input
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          placeholder="Tag (ex.: Projeto)"
          className="ova-input-hud h-8 text-xs"
        />
      </div>

      <textarea
        rows={2}
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder="Descrição resumida do módulo..."
        className="ova-input-hud w-full rounded-md p-2 text-xs text-foreground"
      />

      <textarea
        rows={2}
        value={project}
        onChange={(e) => setProject(e.target.value)}
        placeholder="Enunciado do projeto prático / GitHub (opcional)..."
        className="ova-input-hud w-full rounded-md p-2 text-xs text-foreground"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-foreground/90">
          <input
            type="checkbox"
            checked={isGroupProject}
            onChange={(e) => setIsGroupProject(e.target.checked)}
            className="size-3.5 accent-secondary"
          />
          <span>Projeto em grupo</span>
        </label>

        <select
          aria-label="Status do módulo"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="ova-input-hud h-7 rounded px-2 text-xs text-foreground"
        >
          <option value="published">Publicado</option>
          <option value="draft">Rascunho</option>
        </select>
      </div>

      <div className="flex items-center justify-between gap-1 pt-0.5">
        {onDelete ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => onDelete(moduleItem.id)}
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
            onClick={onCancel}
            className="h-7 px-2 text-xs"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            size="sm"
            className="ova-btn-cyber h-7 px-2.5 text-xs"
          >
            Salvar
          </Button>
        </div>
      </div>
    </form>
  );
}

ModuleEditorForm.propTypes = {
  moduleItem: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string,
    meta: PropTypes.string,
    tag: PropTypes.string,
    desc: PropTypes.string,
    project: PropTypes.string,
    isGroupProject: PropTypes.bool,
    status: PropTypes.string,
  }).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
};
