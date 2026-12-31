import { useState } from "react";
import PropTypes from "prop-types";
import { Plus, Trash2 } from "lucide-react";
import { BlockIcon } from "@/components/BlockIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BLOCK_ICON_OPTIONS } from "@/lib/blockIcons";
import {
  DEFAULT_JOURNEY_RANKS,
  normalizeJourneyRanks,
} from "@/lib/journeyDefaults";

/**
 * Formulário completo no Studio para criar ou editar uma Jornada/Curso:
 * nome, subtítulo, descrição, ícone, selo, status, jornada padrão e patentes (LVL.01..N).
 */
export function JourneyEditorForm({
  mode = "create",
  initialJourney = null,
  canDelete = false,
  onSubmit,
  onCancel,
  onDelete,
}) {
  const [name, setName] = useState(initialJourney?.name ?? "");
  const [subtitle, setSubtitle] = useState(initialJourney?.subtitle ?? "");
  const [description, setDescription] = useState(
    initialJourney?.description ?? ""
  );
  const [badgeLabel, setBadgeLabel] = useState(
    initialJourney?.badge_label ?? "TRILHA"
  );
  const [levelLabel, setLevelLabel] = useState(
    initialJourney?.level_label ?? "Full Stack"
  );
  const [monthlyPriceBrl, setMonthlyPriceBrl] = useState(() =>
    String((Number(initialJourney?.monthly_price_cents ?? 17000) / 100).toFixed(2))
  );
  const [prerequisites, setPrerequisites] = useState(
    initialJourney?.prerequisites ?? ""
  );
  const [iconName, setIconName] = useState(
    initialJourney?.icon_name ?? "rocket"
  );
  const [status, setStatus] = useState(initialJourney?.status ?? "published");
  const [isDefault, setIsDefault] = useState(
    Boolean(initialJourney?.is_default)
  );
  const [ranks, setRanks] = useState(() =>
    initialJourney?.ranks?.length
      ? normalizeJourneyRanks(initialJourney.ranks)
      : DEFAULT_JOURNEY_RANKS.map((r) => ({ ...r }))
  );
  const [showRanks, setShowRanks] = useState(false);

  function updateRankField(idx, field, value) {
    setRanks((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r))
    );
  }

  function addRank() {
    setRanks((prev) => [
      ...prev,
      {
        minPct: Math.min(100, (prev[prev.length - 1]?.minPct ?? 0) + 20),
        code: `LVL.${String(prev.length + 1).padStart(2, "0")}`,
        title: `PATENTE_${prev.length + 1}`,
        hint: "Nova etapa desbloqueada na jornada.",
      },
    ]);
  }

  function removeRank(idx) {
    setRanks((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const parsedPrice = Number(String(monthlyPriceBrl).replace(",", "."));
    const monthlyPriceCents =
      Number.isFinite(parsedPrice) && parsedPrice >= 0
        ? Math.round(parsedPrice * 100)
        : 17000;

    await onSubmit({
      name: name.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      badgeLabel: badgeLabel.trim() || "TRILHA",
      levelLabel: levelLabel.trim() || "Full Stack",
      monthlyPriceCents,
      prerequisites: prerequisites.trim(),
      iconName,
      status,
      isDefault,
      ranks: normalizeJourneyRanks(ranks),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2.5 rounded-lg border border-primary/50 bg-black/70 p-2.5"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
        <span className="inline-flex items-center gap-1.5">
          <BlockIcon iconName={iconName} className="size-3.5 text-primary" />
          {mode === "create" ? "NOVA_TRILHA" : "EDITAR_TRILHA"}
        </span>
      </div>

      <Input
        placeholder="Nome da trilha (ex.: Trilha Roughnecks — C)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="ova-input-hud h-8 text-xs"
        required
      />

      <Input
        placeholder="Subtítulo curto (ex.: Do terminal ao deploy)"
        value={subtitle}
        onChange={(e) => setSubtitle(e.target.value)}
        className="ova-input-hud h-8 text-xs"
      />

      <textarea
        rows={2}
        placeholder="Descrição exibida na vitrine e no circuito da trilha..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="ova-input-hud w-full rounded-md p-2 text-xs text-foreground"
      />

      <div className="grid grid-cols-2 gap-1.5">
        <Input
          placeholder="Selo (ex.: CARRO-CHEFE)"
          value={badgeLabel}
          onChange={(e) => setBadgeLabel(e.target.value)}
          className="ova-input-hud h-8 text-xs"
        />
        <select
          aria-label="Status da trilha"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="ova-input-hud h-8 w-full rounded-md px-2 text-xs text-foreground"
        >
          <option value="published">Publicada</option>
          <option value="draft">Rascunho</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <Input
          placeholder="Nível (ex.: Intermediário)"
          value={levelLabel}
          onChange={(e) => setLevelLabel(e.target.value)}
          className="ova-input-hud h-8 text-xs"
        />
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder="Mensalidade R$"
          title="Valor mensal de referência na vitrine (R$)"
          value={monthlyPriceBrl}
          onChange={(e) => setMonthlyPriceBrl(e.target.value)}
          className="ova-input-hud h-8 text-xs"
        />
      </div>

      <Input
        placeholder="Pré-requisito recomendado (ex.: Lógica ou Trilha Neon)"
        value={prerequisites}
        onChange={(e) => setPrerequisites(e.target.value)}
        className="ova-input-hud h-8 text-xs"
      />

      {/* Ícone rápido da jornada */}
      <div className="space-y-1 rounded-md border border-secondary/20 bg-black/40 p-1.5">
        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-secondary/90">
          Ícone da trilha
        </span>
        <div className="grid grid-cols-5 gap-1">
          {BLOCK_ICON_OPTIONS.slice(0, 10).map((opt) => {
            const Icon = opt.icon;
            const selected = iconName === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                title={opt.label}
                aria-label={`Ícone trilha ${opt.label}`}
                aria-pressed={selected}
                onClick={() => setIconName(opt.key)}
                className={`flex h-7 items-center justify-center rounded border transition-colors ${
                  selected
                    ? "border-primary bg-primary/20 text-primary"
                    : "border-secondary/20 bg-black/35 text-muted-foreground hover:border-secondary/50 hover:text-secondary"
                }`}
              >
                <Icon className="size-3.5" />
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 rounded border border-secondary/20 bg-black/30 px-2 py-1.5 text-xs text-foreground/90">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={(e) => setIsDefault(e.target.checked)}
          className="size-3.5 accent-primary"
        />
        <span>Definir como trilha padrão</span>
      </label>

      {/* Editor expansível de Patentes (LVL.01..N) */}
      <div className="rounded-md border border-secondary/25 bg-black/40 p-2">
        <button
          type="button"
          onClick={() => setShowRanks((v) => !v)}
          className="flex w-full items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-secondary"
        >
          <span>Patentes da Trilha ({ranks.length})</span>
          <span>{showRanks ? "Ocultar" : "Editar"}</span>
        </button>

        {showRanks && (
          <div className="mt-2 space-y-2">
            {ranks.map((rk, idx) => (
              <div
                key={`${idx}-${rk.code}`}
                className="space-y-1 rounded border border-secondary/20 bg-black/50 p-1.5"
              >
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={rk.minPct}
                    onChange={(e) =>
                      updateRankField(idx, "minPct", Number(e.target.value))
                    }
                    title="% mínimo concluído"
                    className="ova-input-hud h-7 w-14 px-1.5 text-xs"
                  />
                  <Input
                    value={rk.code}
                    onChange={(e) =>
                      updateRankField(idx, "code", e.target.value)
                    }
                    placeholder="LVL.01"
                    className="ova-input-hud h-7 w-16 px-1.5 text-xs"
                  />
                  <Input
                    value={rk.title}
                    onChange={(e) =>
                      updateRankField(idx, "title", e.target.value)
                    }
                    placeholder="TÍTULO_PATENTE"
                    className="ova-input-hud h-7 flex-1 px-1.5 text-xs"
                  />
                  {ranks.length > 1 && (
                    <button
                      type="button"
                      aria-label="Remover patente"
                      onClick={() => removeRank(idx)}
                      className="rounded p-1 text-red-300 hover:bg-destructive/15"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  )}
                </div>
                <Input
                  value={rk.hint}
                  onChange={(e) => updateRankField(idx, "hint", e.target.value)}
                  placeholder="Frase exibida nesta patente..."
                  className="ova-input-hud h-7 text-[11px]"
                />
              </div>
            ))}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={addRank}
              className="h-7 w-full border-secondary/40 bg-secondary/10 font-mono text-[10px] uppercase text-secondary"
            >
              <Plus className="size-3" />
              Adicionar patente
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-1 pt-0.5">
        {mode === "edit" && onDelete ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={!canDelete}
            title={
              canDelete
                ? "Arquivar trilha"
                : "Não é possível arquivar a única trilha ativa"
            }
            onClick={() => onDelete(initialJourney.id)}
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
            className="ova-btn-cyber h-7 px-2.5 text-xs"
          >
            {mode === "create" ? "Criar" : "Salvar"}
          </Button>
        </div>
      </div>
    </form>
  );
}

JourneyEditorForm.propTypes = {
  mode: PropTypes.oneOf(["create", "edit"]),
  initialJourney: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    subtitle: PropTypes.string,
    description: PropTypes.string,
    badge_label: PropTypes.string,
    icon_name: PropTypes.string,
    status: PropTypes.string,
    is_default: PropTypes.bool,
    ranks: PropTypes.array,
  }),
  canDelete: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
};
