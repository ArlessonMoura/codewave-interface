import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Archive,
  Calendar,
  CalendarPlus,
  Clock,
  Download,
  ExternalLink,
  GraduationCap,
  Plus,
  Rocket,
  RotateCcw,
  Trash2,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { AdminMissionsPanel } from "@/components/admin/AdminMissionsPanel";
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
import {
  buildGoogleCalendarLinks,
  calculateSlotDurationHours,
  calculateWeeklyHours,
  downloadCohortIcs,
  formatDurationLabel,
  formatScheduleSummary,
  normalizeSchedule,
  WEEKDAYS,
} from "@/lib/cohortSchedule";
import { getCohortStatusLabel } from "@/lib/domainLabels";
import { adminService, formatCurrencyBrl } from "@/services/adminService";
import { contentService } from "@/services/contentService";

const DEFAULT_SCHEDULE = [
  { day: "TUE", start: "19:00", end: "21:00" },
  { day: "THU", start: "19:00", end: "21:00" },
];

const EMPTY_FORM = {
  id: null,
  journey_id: "",
  code: "",
  name: "",
  ideal_students: 20,
  max_students: 30,
  min_duration_months: 10,
  base_monthly_fee_brl: "170",
  startup_challenge_enabled: false,
  status: "active",
  starts_at: "",
  meeting_url: "",
  timezone: "America/Sao_Paulo",
  default_start: "19:00",
  default_end: "21:00",
  class_schedule: DEFAULT_SCHEDULE,
};

export default function AdminCohortsPage() {
  const { user, isDevPreview } = useAuth();
  const [allCohorts, setAllCohorts] = useState([]);
  const [journeys, setJourneys] = useState([]);
  const [listFilter, setListFilter] = useState("active");
  const [hardDeleteTargetId, setHardDeleteTargetId] = useState(null);
  const [hardDeleteConfirm, setHardDeleteConfirm] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const list = await adminService.loadCohorts({ isDevPreview });
    setAllCohorts(list);
  }, [isDevPreview]);

  useEffect(() => {
    let active = true;
    adminService.loadCohorts({ isDevPreview }).then((list) => {
      if (active) setAllCohorts(list);
    });
    contentService
      .fetchJourneys({ includeDrafts: true, isDevPreview })
      .then(({ journeys: list }) => {
        if (active && Array.isArray(list)) setJourneys(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  const activeCohorts = useMemo(
    () => allCohorts.filter((c) => !c.deleted_at),
    [allCohorts]
  );
  const archivedCohorts = useMemo(
    () => allCohorts.filter((c) => Boolean(c.deleted_at)),
    [allCohorts]
  );
  const visibleCohorts =
    listFilter === "archived" ? archivedCohorts : activeCohorts;

  const normalizedSchedule = useMemo(
    () => normalizeSchedule(form.class_schedule),
    [form.class_schedule]
  );

  const computedWeeklyHours = useMemo(
    () => calculateWeeklyHours(normalizedSchedule),
    [normalizedSchedule]
  );

  const selectedDayCodes = useMemo(
    () => new Set(normalizedSchedule.map((s) => s.day)),
    [normalizedSchedule]
  );

  const hasInvalidSlot = useMemo(
    () =>
      normalizedSchedule.some(
        (slot) => calculateSlotDurationHours(slot.start, slot.end) <= 0
      ),
    [normalizedSchedule]
  );

  function toggleWeekday(dayCode) {
    setForm((prev) => {
      const current = normalizeSchedule(prev.class_schedule);
      const exists = current.some((s) => s.day === dayCode);
      const next = exists
        ? current.filter((s) => s.day !== dayCode)
        : [
            ...current,
            {
              day: dayCode,
              start: prev.default_start || "19:00",
              end: prev.default_end || "21:00",
            },
          ];
      return { ...prev, class_schedule: normalizeSchedule(next) };
    });
  }

  function updateDayTime(dayCode, field, value) {
    setForm((prev) => ({
      ...prev,
      class_schedule: normalizeSchedule(prev.class_schedule).map((slot) =>
        slot.day === dayCode ? { ...slot, [field]: value } : slot
      ),
    }));
  }

  function applyDefaultTimeToAll() {
    if (
      calculateSlotDurationHours(form.default_start, form.default_end) <= 0
    ) {
      toast.error("HORÁRIO_DE_FIM_DEVE_SER_MAIOR_QUE_INÍCIO");
      return;
    }
    setForm((prev) => ({
      ...prev,
      class_schedule: normalizeSchedule(prev.class_schedule).map((slot) => ({
        ...slot,
        start: prev.default_start,
        end: prev.default_end,
      })),
    }));
    toast.success("HORÁRIO_PADRÃO_APLICADO_AOS_DIAS_SELECIONADOS");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const feeCents = Math.round(
      Number(String(form.base_monthly_fee_brl).replace(",", ".")) * 100
    );
    if (Number.isNaN(feeCents) || feeCents < 0) {
      toast.error("MENSALIDADE_BASE_INVÁLIDA");
      return;
    }

    if (normalizedSchedule.length === 0) {
      toast.error("SELECIONE_AO_MENOS_UM_DIA_DA_SEMANA");
      return;
    }

    if (hasInvalidSlot) {
      toast.error("CORRIJA_OS_HORÁRIOS: FIM_DEVE_SER_MAIOR_QUE_INÍCIO");
      return;
    }

    if (computedWeeklyHours < 4) {
      toast.error("CARGA_SEMANAL_MÍNIMA_É_DE_4_HORAS (BR-016)");
      return;
    }

    setSaving(true);
    try {
      await adminService.saveCohort({
        isDevPreview,
        adminId: user?.id,
        cohort: {
          id: form.id,
          journey_id:
            form.journey_id ||
            journeys.find((j) => j.is_default)?.id ||
            journeys[0]?.id ||
            null,
          code: form.code,
          name: form.name,
          ideal_students: form.ideal_students,
          max_students: form.max_students,
          weekly_hours: computedWeeklyHours,
          min_duration_months: form.min_duration_months,
          base_monthly_fee_cents: feeCents,
          startup_challenge_enabled: form.startup_challenge_enabled,
          status: form.status,
          starts_at: form.starts_at,
          meeting_url: form.meeting_url,
          timezone: form.timezone,
          class_schedule: normalizedSchedule,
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

  async function handleRestore(cohort) {
    await adminService.restoreCohort({
      isDevPreview,
      adminId: user?.id,
      cohort,
    });
    await reload();
    toast.success("TURMA_RESTAURADA");
  }

  async function handleHardDelete(cohort) {
    try {
      await adminService.hardDeleteCohort({
        isDevPreview,
        adminId: user?.id,
        cohort,
        confirmationText: hardDeleteConfirm,
      });
      setHardDeleteTargetId(null);
      setHardDeleteConfirm("");
      await reload();
      toast.success("TURMA_EXCLUÍDA_DEFINITIVAMENTE");
    } catch (error) {
      toast.error(
        error?.message === "CONFIRMAÇÃO_INVÁLIDA"
          ? `DIGITE 'DELETAR' OU '${cohort.code}' PARA CONFIRMAR`
          : "ERRO_AO_EXCLUIR_TURMA"
      );
    }
  }

  function handleEdit(cohort) {
    const existingSchedule = normalizeSchedule(cohort.class_schedule);
    const firstSlot = existingSchedule[0];
    setForm({
      ...EMPTY_FORM,
      ...cohort,
      journey_id: cohort.journey_id ?? "",
      starts_at: cohort.starts_at ?? "",
      meeting_url: cohort.meeting_url ?? "",
      timezone: cohort.timezone || "America/Sao_Paulo",
      default_start: firstSlot?.start ?? "19:00",
      default_end: firstSlot?.end ?? "21:00",
      class_schedule:
        existingSchedule.length > 0 ? existingSchedule : DEFAULT_SCHEDULE,
      base_monthly_fee_brl: String(
        ((cohort.base_monthly_fee_cents ?? 17000) / 100).toFixed(2)
      ),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="space-y-1 px-6 pt-5 pb-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
            <span className="ova-led size-1.5 text-secondary" />
            <span>GOV.03 // クラス・スケジュール // TURMAS & AGENDA</span>
          </div>
          <h1 className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
            TURMAS_CODEWAVE
          </h1>
          <CardDescription className="text-sm text-foreground/80">
            Crie turmas vinculadas às trilhas, configure grades semanais com
            Google Calendar e gerencie missões e avisos.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Formulário Nova / Editar Turma */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="px-6 pt-5 pb-3">
          <CardTitle className="font-mono text-xl tracking-wider text-secondary">
            {form.id ? `EDITAR_TURMA // ${form.code}` : "CRIAR_NOVA_TURMA"}
          </CardTitle>
          <CardDescription className="text-sm text-foreground/80">
            Defina os dias da semana e o horário de início e fim de cada dia. A
            carga horária semanal é calculada automaticamente (mín. 4h/sem) e já
            fica pronta para enviar ao Google Calendar.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-5 sm:grid-cols-6"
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

            {journeys.length > 0 && (
              <div className="grid gap-2 sm:col-span-6">
                <Label
                  htmlFor="cohort-journey"
                  className="font-mono text-sm uppercase tracking-[0.14em] text-primary"
                >
                  trilha_da_turma
                </Label>
                <select
                  id="cohort-journey"
                  value={
                    form.journey_id ||
                    journeys.find((j) => j.is_default)?.id ||
                    journeys[0]?.id ||
                    ""
                  }
                  onChange={(e) =>
                    setForm({ ...form, journey_id: e.target.value })
                  }
                  className="ova-input-hud h-11 w-full rounded-lg px-3 text-base text-foreground"
                >
                  {journeys.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.name}
                      {j.subtitle ? ` — ${j.subtitle}` : ""}
                      {j.status === "draft" ? " [Rascunho]" : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Grade Semanal Flexível + Cálculo Automático de Horas/Semana */}
            <div className="space-y-4 rounded-xl border border-secondary/35 bg-black/35 p-4 sm:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-[0.14em] text-secondary">
                  <Calendar className="size-4" />
                  DIAS_E_HORÁRIOS_DAS_AULAS (AO VIVO)
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-secondary/50 bg-secondary/12 px-2.5 py-1 font-mono text-xs uppercase text-secondary"
                  >
                    {normalizedSchedule.length}{" "}
                    {normalizedSchedule.length === 1
                      ? "dia/semana"
                      : "dias/semana"}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      computedWeeklyHours >= 4 && !hasInvalidSlot
                        ? "border-[#c4ff00]/60 bg-[#c4ff00]/15 px-2.5 py-1 font-mono text-xs font-bold uppercase text-[#c4ff00]"
                        : "border-destructive/65 bg-destructive/15 px-2.5 py-1 font-mono text-xs font-bold uppercase text-red-200"
                    }
                  >
                    {computedWeeklyHours}h/sem (automático)
                  </Badge>
                </div>
              </div>

              {/* Atalho de horário padrão */}
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-secondary/20 bg-black/30 p-3 sm:grid-cols-12 sm:items-end">
                <div className="grid gap-1.5 sm:col-span-3">
                  <Label
                    htmlFor="cohort-default-start"
                    className="font-mono text-xs uppercase tracking-[0.14em] text-foreground/80"
                  >
                    início_padrão
                  </Label>
                  <Input
                    id="cohort-default-start"
                    type="time"
                    value={form.default_start}
                    onChange={(e) =>
                      setForm({ ...form, default_start: e.target.value })
                    }
                    className="ova-input-hud h-11 px-3 text-base"
                  />
                </div>
                <div className="grid gap-1.5 sm:col-span-3">
                  <Label
                    htmlFor="cohort-default-end"
                    className="font-mono text-xs uppercase tracking-[0.14em] text-foreground/80"
                  >
                    fim_padrão
                  </Label>
                  <Input
                    id="cohort-default-end"
                    type="time"
                    value={form.default_end}
                    onChange={(e) =>
                      setForm({ ...form, default_end: e.target.value })
                    }
                    className="ova-input-hud h-11 px-3 text-base"
                  />
                </div>
                <div className="sm:col-span-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={applyDefaultTimeToAll}
                    disabled={normalizedSchedule.length === 0}
                    className="min-h-11 w-full border-secondary/45 bg-secondary/10 px-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-secondary hover:bg-secondary/20"
                  >
                    <Clock className="size-4" />
                    APLICAR_HORÁRIO_PADRÃO_A_TODOS_OS_DIAS
                  </Button>
                </div>
              </div>

              {/* Seletor dos dias da semana */}
              <div className="space-y-2">
                <span className="block font-mono text-xs uppercase tracking-[0.14em] text-foreground/80">
                  Selecione os dias da semana (você pode ajustar horários
                  diferentes em cada dia abaixo):
                </span>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((wd) => {
                    const active = selectedDayCodes.has(wd.code);
                    return (
                      <Button
                        key={wd.code}
                        type="button"
                        aria-pressed={active}
                        variant={active ? "default" : "outline"}
                        onClick={() => toggleWeekday(wd.code)}
                        className={
                          active
                            ? "ova-btn-cyber min-h-11 min-w-16 px-3 font-mono text-sm font-bold uppercase"
                            : "min-h-11 min-w-16 border-secondary/35 bg-black/40 px-3 font-mono text-sm uppercase text-foreground/80 hover:border-secondary hover:text-secondary"
                        }
                      >
                        {wd.short}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Horários individuais por dia selecionado */}
              {normalizedSchedule.length > 0 ? (
                <div className="space-y-2.5">
                  {normalizedSchedule.map((slot) => {
                    const wd = WEEKDAYS.find((d) => d.code === slot.day);
                    const dur = calculateSlotDurationHours(
                      slot.start,
                      slot.end
                    );
                    return (
                      <div
                        key={slot.day}
                        className="grid grid-cols-1 gap-3 rounded-lg border border-secondary/25 bg-black/40 p-3 sm:grid-cols-12 sm:items-center"
                      >
                        <div className="flex items-center justify-between sm:col-span-4">
                          <span className="font-mono text-base font-bold text-foreground">
                            {wd?.label ?? slot.day}
                          </span>
                          <Badge
                            variant="outline"
                            className={
                              dur > 0
                                ? "border-[#c4ff00]/50 bg-[#c4ff00]/12 font-mono text-xs text-[#c4ff00]"
                                : "border-destructive/60 bg-destructive/15 font-mono text-xs text-red-200"
                            }
                          >
                            {dur > 0 ? formatDurationLabel(dur) : "Inválido"}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:col-span-6">
                          <div className="grid gap-1">
                            <Label
                              htmlFor={`slot-start-${slot.day}`}
                              className="font-mono text-xs uppercase text-secondary"
                            >
                              Início
                            </Label>
                            <Input
                              id={`slot-start-${slot.day}`}
                              type="time"
                              required
                              value={slot.start}
                              onChange={(e) =>
                                updateDayTime(slot.day, "start", e.target.value)
                              }
                              className="ova-input-hud h-11 px-3 text-base"
                            />
                          </div>
                          <div className="grid gap-1">
                            <Label
                              htmlFor={`slot-end-${slot.day}`}
                              className="font-mono text-xs uppercase text-secondary"
                            >
                              Fim
                            </Label>
                            <Input
                              id={`slot-end-${slot.day}`}
                              type="time"
                              required
                              value={slot.end}
                              onChange={(e) =>
                                updateDayTime(slot.day, "end", e.target.value)
                              }
                              className="ova-input-hud h-11 px-3 text-base"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end sm:col-span-2">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => toggleWeekday(slot.day)}
                            className="min-h-10 px-3 font-mono text-xs uppercase text-red-300 hover:bg-destructive/15"
                          >
                            Remover
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-amber-400/45 bg-amber-500/8 p-3 text-sm text-amber-200">
                  Selecione ao menos 1 dia acima para calcular automaticamente a
                  carga horária semanal.
                </p>
              )}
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
                h/sem (auto)
              </Label>
              <Input
                id="cohort-hours"
                type="text"
                readOnly
                value={`${computedWeeklyHours}h`}
                className="ova-input-hud h-11 cursor-default px-3 text-base font-bold text-[#c4ff00]"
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

            <div className="grid gap-2 sm:col-span-2">
              <Label
                htmlFor="cohort-starts-at"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                início_da_turma
              </Label>
              <Input
                id="cohort-starts-at"
                type="date"
                value={form.starts_at}
                onChange={(e) =>
                  setForm({ ...form, starts_at: e.target.value })
                }
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="grid gap-2 sm:col-span-4">
              <Label
                htmlFor="cohort-meet-url"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                link_google_meet (opcional)
              </Label>
              <Input
                id="cohort-meet-url"
                type="url"
                placeholder="https://meet.google.com/xxx-yyyy-zzz"
                value={form.meeting_url}
                onChange={(e) =>
                  setForm({ ...form, meeting_url: e.target.value })
                }
                className="ova-input-hud h-11 px-3 text-base"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-6">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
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
                    className="min-h-11 font-mono text-xs uppercase"
                  >
                    CANCELAR
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={saving}
                  className="ova-btn-cyber min-h-11 px-5 font-mono text-xs font-bold uppercase tracking-[0.18em]"
                >
                  <Plus className="size-4" />
                  {form.id ? "SALVAR_ALTERAÇÕES" : "CRIAR_TURMA"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Filtro Ativas / Arquivadas */}
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant={listFilter === "active" ? "default" : "outline"}
          onClick={() => {
            setListFilter("active");
            setHardDeleteTargetId(null);
            setHardDeleteConfirm("");
          }}
          className={
            listFilter === "active"
              ? "ova-btn-cyber min-h-11 px-4 font-mono text-sm font-bold uppercase tracking-[0.12em]"
              : "min-h-11 border-secondary/40 bg-black/35 px-4 font-mono text-sm uppercase tracking-[0.12em] text-foreground/85 hover:border-secondary hover:text-secondary"
          }
        >
          Ativas ({activeCohorts.length})
        </Button>
        <Button
          type="button"
          variant={listFilter === "archived" ? "default" : "outline"}
          onClick={() => {
            setListFilter("archived");
            setHardDeleteTargetId(null);
            setHardDeleteConfirm("");
          }}
          className={
            listFilter === "archived"
              ? "ova-btn-cyber min-h-11 px-4 font-mono text-sm font-bold uppercase tracking-[0.12em]"
              : "min-h-11 border-amber-400/45 bg-black/35 px-4 font-mono text-sm uppercase tracking-[0.12em] text-amber-200 hover:border-amber-400 hover:bg-amber-500/12"
          }
        >
          <Archive className="size-4" />
          Arquivadas ({archivedCohorts.length})
        </Button>
      </div>

      {/* Cards de Turmas + Botões Google Calendar / .ics */}
      {visibleCohorts.length === 0 ? (
        <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-xl p-8 text-center">
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-muted-foreground">
            {listFilter === "archived"
              ? "NENHUMA_TURMA_ARQUIVADA"
              : "NENHUMA_TURMA_ATIVA_CADASTRADA"}
          </p>
        </Card>
      ) : (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleCohorts.map((cohort) => {
          const schedule = normalizeSchedule(cohort.class_schedule);
          const gcalLinks = buildGoogleCalendarLinks(cohort);
          const isArchived = Boolean(cohort.deleted_at);
          const isConfirmingHardDelete = hardDeleteTargetId === cohort.id;

          return (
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
                  className={
                    isArchived
                      ? "border-amber-400/55 bg-amber-500/15 px-2.5 py-1 font-mono text-xs uppercase text-amber-200"
                      : "border-[#c4ff00]/55 bg-[#c4ff00]/12 px-2.5 py-1 font-mono text-xs uppercase text-[#c4ff00]"
                  }
                >
                  {isArchived ? "Arquivada" : getCohortStatusLabel(cohort.status)}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-3.5 px-5 pb-5 text-sm text-foreground/85">
                <div className="grid grid-cols-2 gap-2.5 font-mono text-sm">
                  <span>
                    Vagas: {cohort.ideal_students}–{cohort.max_students}
                  </span>
                  <span>
                    Carga: {cohort.weekly_hours}h/sem (
                    {schedule.length || "—"}d)
                  </span>
                  <span>Duração: &gt;= {cohort.min_duration_months}m</span>
                  <span className="font-bold text-[#c4ff00]">
                    Base: {formatCurrencyBrl(cohort.base_monthly_fee_cents)}
                  </span>
                </div>

                {/* Resumo da grade semanal */}
                <div className="space-y-1.5 rounded-lg border border-secondary/25 bg-black/35 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-secondary">
                    <Clock className="size-3.5" />
                    Grade semanal
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {formatScheduleSummary(schedule)}
                  </p>
                  {cohort.meeting_url && (
                    <a
                      href={cohort.meeting_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[#c4ff00] underline-offset-4 hover:underline"
                    >
                      <Video className="size-3.5" />
                      Sala Google Meet
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>

                {/* Conexão com Google Calendar (apenas turmas ativas) */}
                {!isArchived && gcalLinks.length > 0 && (
                  <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/8 p-3">
                    <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-primary">
                      <CalendarPlus className="size-3.5" />
                      Google Calendar
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {gcalLinks.map((item) => (
                        <Button
                          key={item.key}
                          asChild
                          size="sm"
                          variant="outline"
                          className="min-h-10 border-secondary/45 bg-secondary/12 px-3 font-mono text-xs uppercase text-secondary hover:bg-secondary/22"
                        >
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <CalendarPlus className="size-3.5" />
                            {gcalLinks.length === 1
                              ? "ADICIONAR_NO_GOOGLE_CALENDAR"
                              : `GCAL: ${item.label}`}
                          </a>
                        </Button>
                      ))}

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          downloadCohortIcs(cohort);
                          toast.success(
                            "ARQUIVO_.ICS_BAIXADO — IMPORTE_NO_GOOGLE_CALENDAR"
                          );
                        }}
                        className="min-h-10 border-amber-400/50 bg-amber-500/12 px-3 font-mono text-xs uppercase text-amber-200 hover:bg-amber-500/22"
                      >
                        <Download className="size-3.5" />
                        EXPORTAR_.ICS
                      </Button>
                    </div>
                  </div>
                )}

                {cohort.startup_challenge_enabled && (
                  <div className="inline-flex items-center gap-1.5 rounded border border-primary/45 bg-primary/12 px-2.5 py-1 font-mono text-xs uppercase text-primary">
                    <Rocket className="size-3.5" />
                    Startup da turma habilitada
                  </div>
                )}

                {isArchived ? (
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap items-center justify-end gap-2.5">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleRestore(cohort)}
                        className="min-h-11 border-[#c4ff00]/55 bg-[#c4ff00]/12 px-4 font-mono text-xs font-bold uppercase text-[#c4ff00] hover:bg-[#c4ff00]/20"
                      >
                        <RotateCcw className="size-4" />
                        RESTAURAR
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setHardDeleteTargetId(
                            isConfirmingHardDelete ? null : cohort.id
                          );
                          setHardDeleteConfirm("");
                        }}
                        className="min-h-11 px-4 font-mono text-xs font-bold uppercase text-red-300 hover:bg-destructive/15"
                      >
                        <Trash2 className="size-4" />
                        EXCLUIR_DEFINITIVAMENTE
                      </Button>
                    </div>

                    {isConfirmingHardDelete && (
                      <div className="space-y-2.5 rounded-xl border border-destructive/65 bg-destructive/12 p-4">
                        <p className="text-sm text-foreground/90">
                          Exclusão permanente e irreversível (remove também
                          matrículas vinculadas a esta turma). Digite{" "}
                          <strong>DELETAR</strong> ou{" "}
                          <strong>{cohort.code}</strong> para confirmar:
                        </p>
                        <Input
                          aria-label={`Confirmar exclusão definitiva de ${cohort.code}`}
                          placeholder={`Digite DELETAR ou ${cohort.code}`}
                          value={hardDeleteConfirm}
                          onChange={(e) => setHardDeleteConfirm(e.target.value)}
                          className="ova-input-hud h-11 px-3 text-base"
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                              setHardDeleteTargetId(null);
                              setHardDeleteConfirm("");
                            }}
                            className="min-h-10 font-mono text-xs uppercase"
                          >
                            CANCELAR
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            disabled={!hardDeleteConfirm.trim()}
                            onClick={() => handleHardDelete(cohort)}
                            className="min-h-10 px-4 font-mono text-xs font-bold uppercase"
                          >
                            CONFIRMAR_EXCLUSÃO
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleEdit(cohort)}
                      className="min-h-11 border-secondary/45 bg-secondary/12 px-4 font-mono text-xs font-bold uppercase text-secondary"
                    >
                      EDITAR
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => handleDelete(cohort)}
                      className="min-h-11 px-4 font-mono text-xs font-bold uppercase text-amber-200 hover:bg-amber-500/15"
                    >
                      <Archive className="size-4" />
                      ARQUIVAR
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
      )}

      <AdminMissionsPanel cohorts={activeCohorts} />
    </div>
  );
}
