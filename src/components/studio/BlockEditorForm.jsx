import { useRef, useState } from "react";
import PropTypes from "prop-types";
import { ImagePlus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { BlockIcon } from "@/components/BlockIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BLOCK_ICON_OPTIONS } from "@/lib/blockIcons";

/**
 * Formulário compacto reutilizado no Studio para criar ou editar um Bloco de trilhas:
 * nome, rótulo da barra lateral, seletor visual de ícone Lucide (ou imagem SVG/WebP própria)
 * e marcação opcional de bloco Extra.
 */
export function BlockEditorForm({
  mode = "create",
  initialBlock = null,
  trackCount = 0,
  onSubmit,
  onCancel,
  onDelete,
  onUploadIcon,
}) {
  const [name, setName] = useState(initialBlock?.name ?? "");
  const [label, setLabel] = useState(initialBlock?.label ?? "");
  const [iconName, setIconName] = useState(initialBlock?.icon_name ?? "layers");
  const [iconUrl, setIconUrl] = useState(initialBlock?.icon_url ?? "");
  const [isExtra, setIsExtra] = useState(Boolean(initialBlock?.is_extra));
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  async function handleUpload(file) {
    if (!file || !onUploadIcon) return;
    setUploading(true);
    try {
      const url = await onUploadIcon(file);
      if (url) {
        setIconUrl(url);
        toast.success("ÍCONE_DO_BLOCO_CARREGADO");
      }
    } catch (err) {
      toast.error(
        err?.message === "FORMATO_IMAGEM_INVÁLIDO"
          ? "USE_SVG_PNG_JPG_OU_WEBP"
          : err?.message === "IMAGEM_MUITO_GRANDE"
            ? "IMAGEM_DEVE_TER_NO_MÁXIMO_2MB"
            : "ERRO_AO_ENVIAR_ÍCONE"
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await onSubmit({
      name: name.trim(),
      label: (label.trim() || name.trim()),
      iconName,
      iconUrl,
      isExtra,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2.5 rounded-lg border border-amber-400/40 bg-black/60 p-2.5"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300">
        <span className="inline-flex items-center gap-1.5">
          <BlockIcon
            iconName={iconName}
            iconUrl={iconUrl}
            className="size-3.5 text-amber-300"
          />
          {mode === "create" ? "NOVO_BLOCO" : "EDITAR_BLOCO"}
        </span>
      </div>

      <Input
        placeholder="Nome do bloco (ex.: DevOps & Cloud)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="ova-input-hud h-8 text-xs"
        required
      />

      <Input
        placeholder="Rótulo no menu (opcional — igual ao nome)"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        className="ova-input-hud h-8 text-xs"
      />

      {/* Seletor visual de ícones vetoriais (1 clique) */}
      <div className="space-y-1.5 rounded-md border border-secondary/25 bg-black/40 p-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary/90">
            Ícone do bloco
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/svg+xml,image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
          {onUploadIcon && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-6 border-secondary/40 bg-secondary/10 px-2 font-mono text-[10px] uppercase text-secondary hover:bg-secondary/20"
            >
              <ImagePlus className="size-3" />
              {uploading ? "Enviando..." : "Subir SVG/PNG"}
            </Button>
          )}
        </div>

        {iconUrl ? (
          <div className="flex items-center justify-between gap-2 rounded border border-secondary/35 bg-black/50 px-2 py-1.5">
            <div className="flex items-center gap-2">
              <img
                src={iconUrl}
                alt="Ícone customizado do bloco"
                className="size-5 object-contain"
              />
              <span className="text-[11px] text-[#c4ff00]">
                Ícone próprio ativo
              </span>
            </div>
            <button
              type="button"
              title="Voltar para ícone vetorial"
              aria-label="Remover imagem própria do bloco"
              onClick={() => setIconUrl("")}
              className="rounded p-1 text-muted-foreground hover:text-destructive"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-1">
            {BLOCK_ICON_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = iconName === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  title={opt.label}
                  aria-label={`Ícone ${opt.label}`}
                  aria-pressed={selected}
                  onClick={() => setIconName(opt.key)}
                  className={`flex h-7 items-center justify-center rounded border transition-colors ${
                    selected
                      ? "border-amber-300 bg-amber-400/20 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.3)]"
                      : "border-secondary/20 bg-black/35 text-muted-foreground hover:border-secondary/50 hover:text-secondary"
                  }`}
                >
                  <Icon className="size-3.5" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-2 rounded border border-secondary/20 bg-black/30 px-2 py-1.5 text-xs text-foreground/90">
        <input
          type="checkbox"
          checked={isExtra}
          onChange={(e) => setIsExtra(e.target.checked)}
          className="size-3.5 accent-amber-400"
        />
        <span>Bloco Extra (exige conclusão do curso principal)</span>
      </label>

      <div className="flex items-center justify-between gap-1 pt-0.5">
        {mode === "edit" && onDelete ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={trackCount > 0}
            title={
              trackCount > 0
                ? "Mova ou arquive as trilhas deste bloco antes de arquivá-lo"
                : "Arquivar bloco vazio"
            }
            onClick={() => onDelete(initialBlock.id)}
            className="h-7 px-2 text-xs text-red-300 hover:bg-destructive/15 disabled:opacity-45"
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
            disabled={uploading}
            className="ova-btn-cyber h-7 px-2.5 text-xs"
          >
            {mode === "create" ? "Criar" : "Salvar"}
          </Button>
        </div>
      </div>
    </form>
  );
}

BlockEditorForm.propTypes = {
  mode: PropTypes.oneOf(["create", "edit"]),
  initialBlock: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    label: PropTypes.string,
    icon_name: PropTypes.string,
    icon_url: PropTypes.string,
    is_extra: PropTypes.bool,
  }),
  trackCount: PropTypes.number,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
  onUploadIcon: PropTypes.func,
};
