import { useCallback, useEffect, useState } from "react";
import { GraduationCap, Plus, Rocket, Trash2 } from "lucide-react";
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
import { getCohortStatusLabel } from "@/lib/domainLabels";
import { adminService, formatCurrencyBrl } from "@/services/adminService";

const EMPTY_FORM = {
  id: null,
  code: "",
  name: "",
  ideal_students: 20,
  max_students: 30,
  weekly_hours: 4,
  min_duration_months: 10,
  base_monthly_fee_brl: "170",
  startup_challenge_enabled: false,
  status: "active",
  starts_at: "",
};

export default function AdminCohortsPage() {
  const { user, isDevPreview } = useAuth();
  const [cohorts, setCohorts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const snap = await adminService.loadSnapshot({ isDevPreview });
    setCohorts(snap.cohorts.filter((c) => !c.deleted_at));
  }, [isDevPreview]);

  useEffect(() => {
    let active = true;
    adminService.loadSnapshot({ isDevPreview }).then((snap) => {
      if (active) setCohorts(snap.cohorts.filter((c) => !c.deleted_at));
    });
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  async function handleSubmit(e) {
    e.preventDefault();
    const feeCents = Math.round(
      Number(String(form.base_monthly_fee_brl).replace(",", ".")) * 100
    );
    if (Number.isNaN(feeCents) || feeCents < 0) {
      toast.error("MENSALIDADE_BASE_INVÁLIDA");
      return;
    }

    setSaving(true);
    try {
      await adminService.saveCohort({
        isDevPreview,
        adminId: user?.id,
        cohort: {
          ...form,
          base_monthly_fee_cents: feeCents,
        },
      });
      setForm(EMPTY_FORM);
      await reload();
      toast.success("TURMA_SALVA_COM_SUCESSO");
    } catch {
      toast.error("ERRO_AO_SALVAR_TURMA");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cohort) {
    await adminService.deleteCohort({
      isDevPreview,
      adminId: user?.id,
      cohort,
    });
    await reload();
    toast.success("TURMA_ARQUIVADA");
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.24em] text-amber-300">
          GOV.03 // GESTÃO_DE_TURMAS (BR-016 / BR-017)
        </div>
        <h1 className="ova-chromatic-title font-mono text-3xl font-bold tracking-[0.12em]">
          TURMAS_BOOTCAMP
        </h1>
      </div>

      {/* Formulário Nova / Editar Turma */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="px-6 pt-5 pb-3">
          <CardTitle className="font-mono text-xl tracking-wider text-secondary">
            {form.id ? `EDITAR_TURMA // ${form.code}` : "CRIAR_NOVA_TURMA"}
          </CardTitle>
          <CardDescription className="text-xs">
            Parâmetros padrão: 20 a 30 alunos, mínimo 4h/semana, duração a
            partir de 10 meses e mensalidade a partir de R$ 170.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 sm:grid-cols-6"
          >
            <div className="grid gap-2 sm:col-span-2">
              <Label
                htmlFor="cohort-code"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                código *
              </Label>
              <Input
                id="cohort-code"
                required
                placeholder="T03-NEON-2026"
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                className="ova-input-hud h-11 px-3 text-base uppercase"
              />
            </div>

            <div className="grid gap-2 sm:col-span-4">
              <Label
                htmlFor="cohort-name"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                nome_da_turma *
              </Label>
              <Input
                id="cohort-name"
                required
                placeholder="Turma 03 — Full Stack Noturno"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="grid gap-2 sm:col-span-1">
              <Label
                htmlFor="cohort-ideal"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                ideal
              </Label>
              <Input
                id="cohort-ideal"
                type="number"
                min="1"
                value={form.ideal_students}
                onChange={(e) =>
                  setForm({ ...form, ideal_students: Number(e.target.value) })
                }
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="grid gap-2 sm:col-span-1">
              <Label
                htmlFor="cohort-max"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                máx
              </Label>
              <Input
                id="cohort-max"
                type="number"
                min="1"
                value={form.max_students}
                onChange={(e) =>
                  setForm({ ...form, max_students: Number(e.target.value) })
                }
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="grid gap-2 sm:col-span-1">
              <Label
                htmlFor="cohort-hours"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                h/sem
              </Label>
              <Input
                id="cohort-hours"
                type="number"
                min="4"
                step="0.5"
                value={form.weekly_hours}
                onChange={(e) =>
                  setForm({ ...form, weekly_hours: Number(e.target.value) })
                }
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="grid gap-2 sm:col-span-1">
              <Label
                htmlFor="cohort-months"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                meses
              </Label>
              <Input
                id="cohort-months"
                type="number"
                min="1"
                value={form.min_duration_months}
                onChange={(e) =>
                  setForm({
                    ...form,
                    min_duration_months: Number(e.target.value),
                  })
                }
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="grid gap-2 sm:col-span-2">
              <Label
                htmlFor="cohort-fee"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                mensalidade_base (R$)
              </Label>
              <Input
                id="cohort-fee"
                type="number"
                min="0"
                step="0.01"
                value={form.base_monthly_fee_brl}
                onChange={(e) =>
                  setForm({ ...form, base_monthly_fee_brl: e.target.value })
                }
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-6">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={form.startup_challenge_enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      startup_challenge_enabled: e.target.checked,
                    })
                  }
                  className="size-4 accent-[#00f5ff]"
                />
                <span>
                  Habilitar <strong>Desafio final: a startup da turma</strong>{" "}
                  (opcional)
                </span>
              </label>

              <div className="flex gap-2">
                {form.id && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setForm(EMPTY_FORM)}
                    className="font-mono text-xs uppercase"
                  >
                    CANCELAR
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={saving}
                  className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.18em]"
                >
                  <Plus className="size-3.5" />
                  {form.id ? "SALVAR_ALTERAÇÕES" : "CRIAR_TURMA"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Cards de Turmas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cohorts.map((cohort) => (
          <Card
            key={cohort.id}
            className="ova-glass-panel ova-hud-frame overflow-hidden rounded-xl p-0"
          >
            <CardHeader className="flex flex-row items-start justify-between gap-2 px-5 pt-5 pb-3">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-secondary">
                  <GraduationCap className="size-4" />
                  <span>{cohort.code}</span>
                </div>
                <CardTitle className="mt-1 font-mono text-xl text-foreground">
                  {cohort.name}
                </CardTitle>
              </div>
              <Badge
                variant="outline"
                className="border-[#c4ff00]/55 bg-[#c4ff00]/12 px-2.5 py-1 font-mono text-xs uppercase text-[#c4ff00]"
              >
                {getCohortStatusLabel(cohort.status)}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3.5 px-5 pb-5 text-sm text-foreground/85">
              <div className="grid grid-cols-2 gap-2.5 font-mono text-sm">
                <span>
                  Vagas: {cohort.ideal_students}–{cohort.max_students}
                </span>
                <span>Carga: {cohort.weekly_hours}h/sem</span>
                <span>Duração: &gt;= {cohort.min_duration_months}m</span>
                <span className="font-bold text-[#c4ff00]">
                  Base: {formatCurrencyBrl(cohort.base_monthly_fee_cents)}
                </span>
              </div>

              {cohort.startup_challenge_enabled && (
                <div className="inline-flex items-center gap-1.5 rounded border border-primary/45 bg-primary/12 px-2.5 py-1 font-mono text-xs uppercase text-primary">
                  <Rocket className="size-3.5" />
                  Startup da turma habilitada
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setForm({
                      ...cohort,
                      base_monthly_fee_brl: String(
                        ((cohort.base_monthly_fee_cents ?? 17000) / 100).toFixed(
                          2
                        )
                      ),
                    })
                  }
                  className="min-h-11 border-secondary/45 bg-secondary/12 px-4 font-mono text-xs font-bold uppercase text-secondary"
                >
                  EDITAR
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleDelete(cohort)}
                  className="min-h-11 px-4 font-mono text-xs font-bold uppercase text-red-300 hover:bg-destructive/15"
                >
                  <Trash2 className="size-4" />
                  ARQUIVAR
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
