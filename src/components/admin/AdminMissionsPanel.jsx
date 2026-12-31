import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Clock,
  Eye,
  EyeOff,
  Megaphone,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { cohortEngagementService } from "@/services/cohortEngagementService";

const EMPTY_MISSION = {
  id: null,
  cohort_id: "",
  kind: "mission",
  title: "",
  body: "",
  action_label: "",
  action_url: "",
  due_at: "",
  is_active: true,
};

function toDateTimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function AdminMissionsPanel({ cohorts = [] }) {
  const { user, isDevPreview } = useAuth();
  const [missions, setMissions] = useState([]);
  const [form, setForm] = useState(EMPTY_MISSION);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const list = await cohortEngagementService.loadAdminMissions({
      isDevPreview,
    });
    setMissions(list);
  }, [isDevPreview]);

  useEffect(() => {
    let active = true;
    cohortEngagementService
      .loadAdminMissions({ isDevPreview })
      .then((list) => {
        if (active) setMissions(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await cohortEngagementService.saveMission({
        isDevPreview,
        userId: user?.id,
        mission: form,
      });
      toast.success(
        form.id
          ? "ITEM_ATUALIZADO"
          : form.kind === "mission"
            ? "MISSÃO_PUBLICADA_PARA_OS_ALUNOS"
            : "AVISO_PUBLICADO_NO_MURAL"
      );
      setForm(EMPTY_MISSION);
      await reload();
    } catch {
      toast.error("ERRO_AO_SALVAR_MISSÃO_OU_AVISO");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item) {
    try {
      await cohortEngagementService.toggleMissionActive({
        isDevPreview,
        missionId: item.id,
        isActive: !item.is_active,
      });
      toast.success(item.is_active ? "ITEM_OCULTADO" : "ITEM_ATIVADO");
      await reload();
    } catch {
      toast.error("ERRO_AO_ALTERAR_STATUS");
    }
  }

  async function handleDelete(item) {
    try {
      await cohortEngagementService.deleteMission({
        isDevPreview,
        missionId: item.id,
      });
      toast.success("ITEM_REMOVIDO");
      await reload();
    } catch {
      toast.error("ERRO_AO_REMOVER_ITEM");
    }
  }

  function startEdit(item) {
    setForm({
      id: item.id,
      cohort_id: item.cohort_id || "",
      kind: item.kind,
      title: item.title,
      body: item.body || "",
      action_label: item.action_label || "",
      action_url: item.action_url || "",
      due_at: toDateTimeLocal(item.due_at),
      is_active: item.is_active,
    });
  }

  const cohortNameById = Object.fromEntries(
    cohorts.map((c) => [c.id, `${c.code} — ${c.name}`])
  );

  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />
      <CardHeader className="px-6 pt-5 pb-4">
        <div className="font-mono text-xs uppercase tracking-[0.22em] text-secondary">
          ADM.03B // ミッション制御 // ENGAJAMENTO_ENTRE_AULAS
        </div>
        <CardTitle className="font-mono text-2xl tracking-[0.1em] text-foreground">
          MISSÃO_DA_SEMANA & MURAL_DE_AVISOS
        </CardTitle>
        <CardDescription className="text-sm text-foreground/80">
          Defina metas práticas da semana ou recados com link de repositório
          para guiar os alunos entre as aulas ao vivo no Google Meet.
        </CardDescription>
      </CardHeader>

      <div className="ova-laser-line opacity-70" aria-hidden="true" />

      <CardContent className="space-y-6 p-6">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 rounded-xl border border-secondary/25 bg-black/35 p-4 md:grid-cols-2"
        >
          <div className="space-y-1.5">
            <Label
              htmlFor="mission-kind"
              className="font-mono text-xs uppercase text-secondary"
            >
              Tipo
            </Label>
            <select
              id="mission-kind"
              value={form.kind}
              onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value }))}
              className="ova-input-hud h-11 w-full rounded-lg px-3 text-base text-foreground"
            >
              <option value="mission">Missão da Semana (guia prático)</option>
              <option value="notice">Aviso no Mural (recado rápido)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="mission-cohort"
              className="font-mono text-xs uppercase text-secondary"
            >
              Turma destino
            </Label>
            <select
              id="mission-cohort"
              value={form.cohort_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, cohort_id: e.target.value }))
              }
              className="ova-input-hud h-11 w-full rounded-lg px-3 text-base text-foreground"
            >
              <option value="">Todas as turmas (Aviso/Missão global)</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label
              htmlFor="mission-title"
              className="font-mono text-xs uppercase text-secondary"
            >
              Título *
            </Label>
            <Input
              id="mission-title"
              required
              placeholder="Ex.: Revisar Middlewares + abrir PR da rota /login até quinta"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              className="ova-input-hud h-11"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label
              htmlFor="mission-body"
              className="font-mono text-xs uppercase text-secondary"
            >
              Descrição / Instruções
            </Label>
            <textarea
              id="mission-body"
              rows={2}
              placeholder="Orientações objetivas para os alunos chegarem preparados na próxima aula ao vivo..."
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              className="ova-input-hud w-full rounded-lg p-3 text-base text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="mission-action-label"
              className="font-mono text-xs uppercase text-secondary"
            >
              Texto do botão (opcional)
            </Label>
            <Input
              id="mission-action-label"
              placeholder="Ex.: Abrir repo-base no GitHub"
              value={form.action_label}
              onChange={(e) =>
                setForm((f) => ({ ...f, action_label: e.target.value }))
              }
              className="ova-input-hud h-11"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="mission-action-url"
              className="font-mono text-xs uppercase text-secondary"
            >
              Link (GitHub ou rota interna /trilha/...)
            </Label>
            <Input
              id="mission-action-url"
              placeholder="https://github.com/... ou /trilha/express"
              value={form.action_url}
              onChange={(e) =>
                setForm((f) => ({ ...f, action_url: e.target.value }))
              }
              className="ova-input-hud h-11"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="mission-due"
              className="font-mono text-xs uppercase text-secondary"
            >
              Prazo (opcional)
            </Label>
            <Input
              id="mission-due"
              type="datetime-local"
              value={form.due_at}
              onChange={(e) =>
                setForm((f) => ({ ...f, due_at: e.target.value }))
              }
              className="ova-input-hud h-11"
            />
          </div>

          <div className="flex items-end justify-end gap-2">
            {form.id && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setForm(EMPTY_MISSION)}
                className="h-11 border-secondary/35 font-mono text-xs uppercase"
              >
                CANCELAR
              </Button>
            )}
            <Button
              type="submit"
              disabled={saving}
              className="ova-btn-cyber h-11 px-5 font-mono text-xs font-bold uppercase tracking-[0.16em]"
            >
              <Plus className="size-4" />
              {saving
                ? "SALVANDO..."
                : form.id
                  ? "SALVAR_ALTERAÇÕES"
                  : "PUBLICAR"}
            </Button>
          </div>
        </form>

        <div className="space-y-2.5">
          {missions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-secondary/25 bg-black/25 p-5 text-center text-sm text-muted-foreground">
              Nenhuma missão ou aviso publicado ainda.
            </p>
          ) : (
            missions.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  item.is_active
                    ? "border-secondary/35 bg-black/40"
                    : "border-white/10 bg-black/20 opacity-65"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={
                        item.kind === "mission"
                          ? "border-secondary/50 bg-secondary/10 font-mono text-xs text-secondary"
                          : "border-amber-400/50 bg-amber-500/10 font-mono text-xs text-amber-300"
                      }
                    >
                      {item.kind === "mission" ? (
                        <Target className="mr-1 size-3" />
                      ) : (
                        <Megaphone className="mr-1 size-3" />
                      )}
                      {item.kind === "mission" ? "Missão" : "Aviso"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="border-white/20 font-mono text-xs text-foreground/85"
                    >
                      {item.cohort_id
                        ? cohortNameById[item.cohort_id] || "Turma vinculada"
                        : "Todas as turmas"}
                    </Badge>
                    {!item.is_active && (
                      <Badge
                        variant="outline"
                        className="border-white/20 font-mono text-xs text-muted-foreground"
                      >
                        Oculto
                      </Badge>
                    )}
                    {item.due_at && (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {new Date(item.due_at).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-foreground">{item.title}</p>
                  {item.body && (
                    <p className="text-sm text-foreground/75">{item.body}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(item)}
                    className="h-9 border-secondary/35 font-mono text-xs uppercase text-secondary"
                  >
                    EDITAR
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggle(item)}
                    className="h-9 border-secondary/35 font-mono text-xs uppercase"
                  >
                    {item.is_active ? (
                      <>
                        <EyeOff className="size-3.5" />
                        OCULTAR
                      </>
                    ) : (
                      <>
                        <Eye className="size-3.5" />
                        ATIVAR
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(item)}
                    aria-label="Excluir missão ou aviso"
                    className="h-9 border-destructive/45 text-red-300 hover:bg-destructive/15"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

AdminMissionsPanel.propTypes = {
  cohorts: PropTypes.array,
};
