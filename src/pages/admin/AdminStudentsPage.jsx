import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  Archive,
  CheckCircle2,
  Percent,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  StudentDirectMessagesPanel,
  StudentEnrollmentsAndBundlesPanel,
} from "@/components/admin/AdminStudentExtras";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";
import {
  getAccessStatusLabel,
  getAuditActionLabel,
  getGuardianStatusLabel,
} from "@/lib/domainLabels";
import { adminService, formatCurrencyBrl } from "@/services/adminService";

const FILTERS = [
  { id: "all", label: "Todos" },
  { id: "active", label: "Ativos" },
  { id: "overdue", label: "Em atraso / Bloqueados" },
  { id: "referrals", label: "Alerta de indicação" },
  { id: "minors", label: "Menores de 18" },
  { id: "archived", label: "Arquivados" },
];

export default function AdminStudentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isDevPreview } = useAuth();

  const [snapshot, setSnapshot] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(
    () => searchParams.get("aluno") || null
  );
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState(null);
  const [activeTab, setActiveTab] = useState("access");

  const [discountInputBrl, setDiscountInputBrl] = useState("0");
  const [discountNotes, setDiscountNotes] = useState("");
  const [hardDeleteConfirm, setHardDeleteConfirm] = useState("");
  const [auditReason, setAuditReason] = useState("");
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const data = await adminService.loadStudents({ isDevPreview });
    setSnapshot(data);
  }, [isDevPreview]);

  useEffect(() => {
    let active = true;
    adminService.loadStudents({ isDevPreview }).then((data) => {
      if (active) setSnapshot(data);
    });
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  const selectedStudent = useMemo(
    () => snapshot?.students?.find((s) => s.id === selectedId) ?? null,
    [snapshot, selectedId]
  );

  const activeEnrollmentRecord = useMemo(() => {
    if (!selectedStudent) return null;
    const list = selectedStudent.enrollments ?? [];
    return (
      (selectedEnrollmentId &&
        list.find((e) => e.id === selectedEnrollmentId)) ||
      list[0] ||
      null
    );
  }, [selectedStudent, selectedEnrollmentId]);

  function openStudent(student) {
    const firstEnr = student.enrollments?.[0] ?? null;
    setSelectedId(student.id);
    setSelectedEnrollmentId(firstEnr?.id ?? student.enrollment_id ?? null);
    setActiveTab("access");
    setDiscountInputBrl(
      String(
        (
          (firstEnr?.applied_discount_cents ??
            student.applied_discount_cents ??
            0) / 100
        ).toFixed(2)
      )
    );
    setDiscountNotes(firstEnr?.discount_notes ?? student.discount_notes ?? "");
    setHardDeleteConfirm("");
    setAuditReason("");
    setSearchParams({ aluno: student.id }, { replace: true });
  }

  function handleSwitchEnrollment(enrId) {
    setSelectedEnrollmentId(enrId);
    const enr = selectedStudent?.enrollments?.find((e) => e.id === enrId);
    if (enr) {
      setDiscountInputBrl(
        String((Number(enr.applied_discount_cents ?? 0) / 100).toFixed(2))
      );
      setDiscountNotes(enr.discount_notes ?? "");
    }
  }

  function closeDrawer() {
    setSelectedId(null);
    setSelectedEnrollmentId(null);
    setSearchParams({}, { replace: true });
  }

  async function applyPatch(patch, reason) {
    if (!selectedStudent) return;
    setSaving(true);
    try {
      await adminService.updateStudentState({
        isDevPreview,
        adminId: user?.id,
        student: selectedStudent,
        enrollmentId: activeEnrollmentRecord?.id ?? selectedStudent.enrollment_id,
        patch,
        reason: reason || auditReason || "Alteração pelo Adm Master",
      });
      await reload();
      toast.success("ALTERAÇÃO_SALVA_E_REGISTRADA");
    } catch {
      toast.error("ERRO_AO_ATUALIZAR_REGISTRO");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveManualDiscount(e) {
    e.preventDefault();
    const numeric = Number(String(discountInputBrl).replace(",", "."));
    if (Number.isNaN(numeric) || numeric < 0) {
      toast.error("INFORME_UM_VALOR_VÁLIDO_EM_REAIS");
      return;
    }
    const cents = Math.round(numeric * 100);
    await applyPatch(
      {
        applied_discount_cents: cents,
        discount_notes: discountNotes.trim(),
      },
      `Desconto manual definido para ${formatCurrencyBrl(cents)}${
        discountNotes ? ` — ${discountNotes}` : ""
      }`
    );
  }

  async function handleHardDelete() {
    if (!selectedStudent) return;
    setSaving(true);
    try {
      await adminService.hardDeleteStudent({
        isDevPreview,
        student: selectedStudent,
        confirmationText: hardDeleteConfirm,
        reason: auditReason || "Exclusão definitiva solicitada pelo Adm Master",
      });
      await reload();
      closeDrawer();
      toast.success("CONTA_EXCLUÍDA_DEFINITIVAMENTE");
    } catch (error) {
      toast.error(
        error?.message === "CONFIRMAÇÃO_INVÁLIDA"
          ? "DIGITE 'DELETAR' OU O E-MAIL DO ALUNO PARA CONFIRMAR"
          : "ERRO_AO_EXCLUIR_CONTA"
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredStudents = useMemo(() => {
    const list = snapshot?.students ?? [];
    const term = search.trim().toLowerCase();

    return list.filter((stu) => {
      if (filter === "archived") {
        if (!stu.deleted_at) return false;
      } else {
        if (stu.deleted_at) return false;
        if (filter === "active" && stu.computedAccess.isBlocked) return false;
        if (
          filter === "overdue" &&
          !stu.computedAccess.isBlocked &&
          stu.computedAccess.status !== "grace_period"
        ) {
          return false;
        }
        if (filter === "referrals" && stu.referral_alert === "ok") return false;
        if (filter === "minors" && !stu.is_minor) return false;
      }

      if (!term) return true;
      return (
        (stu.full_name ?? "").toLowerCase().includes(term) ||
        (stu.email ?? "").toLowerCase().includes(term) ||
        (stu.cohort_name ?? "").toLowerCase().includes(term)
      );
    });
  }, [snapshot, search, filter]);

  const studentAuditLogs = useMemo(
    () =>
      (snapshot?.auditLogs ?? []).filter(
        (log) => log.target_id === selectedStudent?.id
      ),
    [snapshot, selectedStudent]
  );

  return (
    <div className="space-y-6">
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-4 px-6 pt-5 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
              <span className="ova-led size-1.5 text-secondary" />
              <span>GESTÃO.02 // ユーザー管理 // ESTUDANTES & FINANCEIRO</span>
            </div>
            <h1 className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
              ALUNOS_E_FINANCEIRO
            </h1>
            <CardDescription className="text-sm text-foreground/80">
              Controle individual por trilha, pacotes financeiros, descontos
              manuais, mensagens diretas e auditoria.
            </CardDescription>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-secondary/80" />
            <Input
              aria-label="Buscar aluno, e-mail ou turma"
              placeholder="Buscar aluno, e-mail ou turma..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ova-input-hud h-12 pl-11 text-base"
            />
          </div>
        </CardHeader>
      </Card>

      {/* Filtros rápidos com alvos amplos (baixa visão / toque) */}
      <div className="flex flex-wrap gap-2.5">
        {FILTERS.map((f) => (
          <Button
            key={f.id}
            type="button"
            variant={filter === f.id ? "default" : "outline"}
            onClick={() => setFilter(f.id)}
            className={
              filter === f.id
                ? "ova-btn-cyber min-h-11 px-4 font-mono text-sm uppercase tracking-[0.12em]"
                : "min-h-11 border-secondary/40 bg-black/35 px-4 font-mono text-sm uppercase tracking-[0.12em] text-foreground/85 hover:border-secondary hover:text-secondary"
            }
          >
            {f.label}
          </Button>
        ))}
      </div>

      {/* Lista de Estudantes com tipografia ampliada e alto contraste */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardContent className="divide-y divide-secondary/20 p-0">
          {filteredStudents.length === 0 ? (
            <div className="p-10 text-center font-mono text-base text-foreground/80">
              NENHUM_ESTUDANTE_ENCONTRADO_NESTE_FILTRO
            </div>
          ) : (
            filteredStudents.map((stu) => {
              const statusColor = stu.deleted_at
                ? "border-slate-400/50 bg-slate-500/20 text-slate-200"
                : stu.computedAccess.isBlocked
                  ? "border-destructive/70 bg-destructive/20 text-red-200"
                  : stu.computedAccess.status === "grace_period"
                    ? "border-amber-400/70 bg-amber-500/18 text-amber-200"
                    : "border-[#c4ff00]/65 bg-[#c4ff00]/15 text-[#c4ff00]";

              const statusText = stu.deleted_at
                ? "Arquivado"
                : stu.manual_access_override
                  ? "Liberação manual ativa"
                  : getAccessStatusLabel(stu.computedAccess.status);

              return (
                <div
                  key={stu.id}
                  className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-secondary/8 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <Avatar className="mt-0.5 size-12 shrink-0 rounded-xl ring-1 ring-secondary/45">
                      {stu.avatar_url && (
                        <AvatarImage
                          src={stu.avatar_url}
                          alt={stu.full_name || stu.email}
                          className="rounded-xl object-cover"
                        />
                      )}
                      <AvatarFallback className="rounded-xl bg-gradient-to-br from-primary/35 to-secondary/30 font-mono text-base font-bold text-foreground">
                        {(stu.full_name || stu.email || "AL")
                          .slice(0, 2)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-lg font-semibold text-foreground">
                        {stu.full_name || "Sem nome"}
                      </span>
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-1 font-mono text-xs uppercase tracking-[0.12em] ${statusColor}`}
                      >
                        {statusText}
                      </Badge>
                      {stu.is_minor && (
                        <Badge
                          variant="outline"
                          className="border-amber-400/65 bg-amber-500/15 px-2.5 py-1 font-mono text-xs text-amber-200"
                        >
                          Menor de 18 (
                          {getGuardianStatusLabel(
                            stu.guardian?.verification_status
                          )}
                          )
                        </Badge>
                      )}
                      {stu.referral_alert === "eligible_needs_apply" && (
                        <Badge
                          variant="outline"
                          className="border-[#c4ff00]/65 bg-[#c4ff00]/15 px-2.5 py-1 font-mono text-xs text-[#c4ff00]"
                        >
                          2+ indicações ativas
                        </Badge>
                      )}
                      {stu.referral_alert ===
                        "lost_eligibility_needs_review" && (
                        <Badge
                          variant="outline"
                          className="border-destructive/70 bg-destructive/20 px-2.5 py-1 font-mono text-xs text-red-200"
                        >
                          Revisar desconto
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-foreground/85">
                      {stu.email} • {stu.cohort_name} • Progresso:{" "}
                      <strong className="font-mono text-base text-secondary">
                        {stu.progress_pct}%
                      </strong>
                    </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
                    <div className="text-left text-sm lg:text-right">
                      <p className="font-mono text-base font-bold text-foreground">
                        {formatCurrencyBrl(stu.net_monthly_cents)}/mês
                      </p>
                      <p className="text-sm text-foreground/80">
                        Desconto manual:{" "}
                        <strong className="font-mono text-amber-300">
                          {formatCurrencyBrl(stu.applied_discount_cents)}
                        </strong>
                      </p>
                    </div>

                    <Button
                      type="button"
                      onClick={() => openStudent(stu)}
                      className="ova-btn-cyber min-h-12 px-5 font-mono text-sm font-bold uppercase tracking-[0.14em]"
                    >
                      <SlidersHorizontal className="size-4" />
                      GERENCIAR
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Painel lateral direito: 100% da tela no celular retrato e >= 50% em telas amplas */}
      <Sheet
        open={Boolean(selectedStudent)}
        onOpenChange={(open) => !open && closeDrawer()}
      >
        <SheetContent
          side="right"
          className="overflow-y-auto border-l border-secondary/45 bg-[#0c0520]/97 p-6 backdrop-blur-xl data-[side=right]:w-full data-[side=right]:max-w-none data-[side=right]:sm:max-w-none data-[side=right]:md:w-[70vw] data-[side=right]:lg:w-[55vw] data-[side=right]:xl:w-[50vw] sm:p-8"
        >
          {selectedStudent && (
            <div className="space-y-6 pb-8">
              <SheetHeader className="space-y-2 p-0 pr-12 text-left">
                <div className="flex items-center gap-4">
                  <Avatar className="size-16 shrink-0 rounded-2xl ring-2 ring-secondary/55">
                    {selectedStudent.avatar_url && (
                      <AvatarImage
                        src={selectedStudent.avatar_url}
                        alt={selectedStudent.full_name || selectedStudent.email}
                        className="rounded-2xl object-cover"
                      />
                    )}
                    <AvatarFallback className="rounded-2xl bg-gradient-to-br from-primary/35 to-secondary/30 font-mono text-2xl font-bold text-foreground">
                      {(selectedStudent.full_name || selectedStudent.email || "AL")
                        .slice(0, 2)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 space-y-1">
                    <div className="font-mono text-xs uppercase tracking-[0.2em] text-secondary/85">
                      CONSOLE_DE_GERENCIAMENTO // {selectedStudent.cohort_name}
                    </div>
                    <SheetTitle className="font-mono text-3xl font-bold text-foreground sm:text-4xl">
                      {selectedStudent.full_name || "Sem nome"}
                    </SheetTitle>
                    <SheetDescription className="text-base text-secondary">
                      {selectedStudent.email} •{" "}
                      {selectedStudent.phone || "Sem celular cadastrado"}
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              {/* Abas amplas e de alto contraste */}
              <div
                role="tablist"
                aria-label="Seções de gerenciamento do aluno"
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-5"
              >
                {[
                  { id: "access", label: "Situação" },
                  { id: "finance", label: "Desconto" },
                  { id: "messages", label: "Mensagens" },
                  { id: "profile", label: "Cadastro" },
                  { id: "danger", label: "Histórico" },
                ].map((tab) => (
                  <Button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    variant={activeTab === tab.id ? "default" : "outline"}
                    onClick={() => setActiveTab(tab.id)}
                    className={
                      activeTab === tab.id
                        ? "ova-btn-cyber min-h-12 px-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em]"
                        : "min-h-12 border-secondary/40 bg-black/45 px-2.5 font-mono text-xs uppercase tracking-[0.08em] text-foreground/85 hover:border-secondary hover:text-secondary"
                    }
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>

              {/* ABA 1: SITUAÇÃO DE ACESSO E LIBERAÇÕES (INDIVIDUAL POR TRILHA) */}
              {activeTab === "access" && (
                <div className="space-y-6">
                  <StudentEnrollmentsAndBundlesPanel
                    student={selectedStudent}
                    cohorts={snapshot?.cohorts ?? []}
                    selectedEnrollmentId={
                      activeEnrollmentRecord?.id ?? selectedStudent.enrollment_id
                    }
                    onSelectEnrollment={handleSwitchEnrollment}
                    adminId={user?.id}
                    isDevPreview={isDevPreview}
                    onReload={reload}
                  />

                  <div className="grid gap-2.5">
                    <Label
                      htmlFor="adm-access-status"
                      className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-secondary"
                    >
                      Situação de acesso —{" "}
                      {activeEnrollmentRecord?.cohort_name ||
                        selectedStudent.cohort_name}
                    </Label>
                    <select
                      id="adm-access-status"
                      disabled={saving}
                      value={
                        activeEnrollmentRecord?.access_status ??
                        selectedStudent.access_status
                      }
                      onChange={(e) =>
                        applyPatch(
                          { access_status: e.target.value },
                          `Situação de acesso alterada para ${getAccessStatusLabel(
                            e.target.value
                          )} (${
                            activeEnrollmentRecord?.cohort_name ||
                            selectedStudent.cohort_name
                          })`
                        )
                      }
                      className="ova-input-hud h-13 rounded-lg px-4 text-base text-foreground"
                    >
                      <option value="active">Ativo (acesso liberado)</option>
                      <option value="grace_period">
                        Em atraso (dentro da tolerância de 10 dias)
                      </option>
                      <option value="blocked_overdue">
                        Bloqueado por inadimplência
                      </option>
                      <option value="blocked_manual">
                        Bloqueado pela coordenação
                      </option>
                      <option value="alumni_active">
                        Concluinte (acesso por +1 ano)
                      </option>
                      <option value="expired_post_grad">
                        Prazo pós-curso encerrado
                      </option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <Button
                      type="button"
                      disabled={saving}
                      variant="outline"
                      onClick={() =>
                        applyPatch(
                          {
                            manual_access_override:
                              !selectedStudent.manual_access_override,
                          },
                          `Liberação manual ${
                            !selectedStudent.manual_access_override
                              ? "ativada"
                              : "desativada"
                          }`
                        )
                      }
                      className="min-h-14 justify-between border-secondary/50 bg-secondary/12 px-4 py-3 text-left text-base font-semibold text-foreground hover:bg-secondary/20"
                    >
                      <span>Liberação manual</span>
                      <span className="font-mono text-base font-bold text-[#c4ff00]">
                        {selectedStudent.manual_access_override
                          ? "ATIVADA"
                          : "DESATIVADA"}
                      </span>
                    </Button>

                    <Button
                      type="button"
                      disabled={saving}
                      variant="outline"
                      onClick={() => {
                        const nextCompleted =
                          !selectedStudent.completed_main_bootcamp;
                        const plusOneYear = nextCompleted
                          ? new Date(
                              Date.now() + 365 * 24 * 60 * 60 * 1000
                            ).toISOString()
                          : null;
                        applyPatch(
                          {
                            completed_main_bootcamp: nextCompleted,
                            platform_access_until: plusOneYear,
                            access_status: nextCompleted
                              ? "alumni_active"
                              : "active",
                          },
                          nextCompleted
                            ? "Curso principal concluído (100%) — acesso estendido por +1 ano"
                            : "Conclusão do curso principal revertida"
                        );
                      }}
                      className="min-h-14 justify-between border-primary/50 bg-primary/12 px-4 py-3 text-left text-base font-semibold text-foreground hover:bg-primary/20"
                    >
                      <span>Curso principal 100%</span>
                      <span className="font-mono text-base font-bold text-secondary">
                        {selectedStudent.completed_main_bootcamp ? "SIM" : "NÃO"}
                      </span>
                    </Button>

                    <Button
                      type="button"
                      disabled={saving}
                      variant="outline"
                      onClick={() =>
                        applyPatch(
                          {
                            has_extra_module: !selectedStudent.has_extra_module,
                          },
                          `Módulo Especial ${
                            !selectedStudent.has_extra_module
                              ? "liberado"
                              : "bloqueado"
                          }`
                        )
                      }
                      className="min-h-14 justify-between border-amber-400/55 bg-amber-500/12 px-4 py-3 text-left text-base font-semibold text-foreground hover:bg-amber-500/22"
                    >
                      <span>Módulo Especial</span>
                      <span className="font-mono text-base font-bold text-amber-300">
                        {selectedStudent.has_extra_module
                          ? "LIBERADO"
                          : "TRAVADO"}
                      </span>
                    </Button>

                    <Button
                      type="button"
                      disabled={saving}
                      variant="outline"
                      onClick={() =>
                        applyPatch(
                          {
                            paid_current_month:
                              !selectedStudent.paid_current_month,
                            access_status: !selectedStudent.paid_current_month
                              ? "active"
                              : selectedStudent.access_status,
                          },
                          `Mensalidade do mês marcada como ${
                            !selectedStudent.paid_current_month
                              ? "paga"
                              : "pendente"
                          }`
                        )
                      }
                      className="min-h-14 justify-between border-[#c4ff00]/55 bg-[#c4ff00]/12 px-4 py-3 text-left text-base font-semibold text-foreground hover:bg-[#c4ff00]/20"
                    >
                      <span>Mensalidade do mês</span>
                      <span className="font-mono text-base font-bold text-[#c4ff00]">
                        {selectedStudent.paid_current_month
                          ? "PAGA"
                          : "PENDENTE"}
                      </span>
                    </Button>
                  </div>
                </div>
              )}

              {/* ABA 2: INDICAÇÕES E DESCONTO 100% MANUAL */}
              {activeTab === "finance" && (
                <form
                  onSubmit={handleSaveManualDiscount}
                  className="space-y-5"
                >
                  <div className="space-y-2 rounded-xl border border-secondary/35 bg-black/40 p-5 text-base">
                    <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-[0.14em] text-secondary">
                      <Percent className="size-5" />
                      SITUAÇÃO DE INDICAÇÕES (APLICAÇÃO MANUAL)
                    </div>
                    <p className="text-foreground">
                      Indicado por:{" "}
                      <strong>
                        {selectedStudent.referred_by_name || "Sem indicação"}
                      </strong>
                    </p>
                    <p className="text-foreground">
                      Estudantes indicados por este aluno:{" "}
                      <strong className="text-[#c4ff00]">
                        {selectedStudent.active_referred_count} ativos
                      </strong>{" "}
                      /{" "}
                      <strong className="text-red-300">
                        {selectedStudent.inactive_referred_count} saíram
                      </strong>
                    </p>
                    <p className="text-sm leading-relaxed text-foreground/80">
                      O sistema apenas sinaliza quando o aluno ganha ou perde 2
                      indicações ativas. Somente você decide aplicar, alterar ou
                      remover o desconto.
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="adm-discount-brl"
                      className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-amber-300"
                    >
                      Valor do desconto manual (R$)
                    </Label>
                    <Input
                      id="adm-discount-brl"
                      type="number"
                      step="0.01"
                      min="0"
                      value={discountInputBrl}
                      onChange={(e) => setDiscountInputBrl(e.target.value)}
                      className="ova-input-hud h-13 px-4 text-base font-semibold"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="adm-discount-notes"
                      className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-secondary"
                    >
                      Motivo ou observação do desconto
                    </Label>
                    <Input
                      id="adm-discount-notes"
                      placeholder="Ex.: 2 indicações ativas na Turma 01"
                      value={discountNotes}
                      onChange={(e) => setDiscountNotes(e.target.value)}
                      className="ova-input-hud h-13 text-base"
                    />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button
                      type="submit"
                      disabled={saving}
                      className="ova-btn-cyber min-h-13 flex-1 font-mono text-sm font-bold uppercase tracking-[0.14em]"
                    >
                      APLICAR_DESCONTO_MANUAL
                    </Button>
                    <Button
                      type="button"
                      disabled={saving}
                      variant="outline"
                      onClick={() => {
                        setDiscountInputBrl("0.00");
                        applyPatch(
                          { applied_discount_cents: 0, discount_notes: "" },
                          "Desconto manual zerado pelo Adm Master"
                        );
                      }}
                      className="min-h-13 border-destructive/60 bg-destructive/15 px-5 font-mono text-sm font-bold uppercase tracking-[0.14em] text-red-200 hover:bg-destructive/25"
                    >
                      ZERAR_DESCONTO
                    </Button>
                  </div>
                </form>
              )}

              {/* ABA 3: MENSAGENS DIRETAS PARA ESTE ALUNO */}
              {activeTab === "messages" && (
                <StudentDirectMessagesPanel
                  student={selectedStudent}
                  adminId={user?.id}
                  isDevPreview={isDevPreview}
                />
              )}

              {/* ABA 4: CADASTRO & LEGALIZAÇÃO MENOR (< 18) */}
              {activeTab === "profile" && (
                <div className="space-y-5 text-base">
                  <div className="space-y-2.5 rounded-xl border border-secondary/35 bg-black/40 p-5">
                    <p>
                      <span className="font-mono text-sm uppercase text-secondary">
                        Celular:{" "}
                      </span>
                      <strong className="text-foreground">
                        {selectedStudent.phone || "—"}
                      </strong>{" "}
                      ({selectedStudent.has_whatsapp ? "Com WhatsApp" : "Sem WhatsApp"})
                    </p>
                    <p>
                      <span className="font-mono text-sm uppercase text-secondary">
                        Nascimento:{" "}
                      </span>
                      <strong className="text-foreground">
                        {selectedStudent.birth_date || "—"}
                      </strong>{" "}
                      ({selectedStudent.is_minor ? "Menor de 18 anos" : "Maior de 18 anos"})
                    </p>
                    <p>
                      <span className="font-mono text-sm uppercase text-secondary">
                        Cidade / UF:{" "}
                      </span>
                      <strong className="text-foreground">
                        {selectedStudent.address_city || "—"} /{" "}
                        {selectedStudent.address_state || "—"}
                      </strong>
                    </p>
                  </div>

                  {selectedStudent.is_minor && selectedStudent.guardian && (
                    <div className="space-y-3.5 rounded-xl border border-amber-400/60 bg-amber-500/10 p-5">
                      <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-[0.14em] text-amber-300">
                        <ShieldAlert className="size-5" />
                        AUTORIZAÇÃO DO RESPONSÁVEL LEGAL (LGPD)
                      </div>
                      <p>
                        Responsável:{" "}
                        <strong>{selectedStudent.guardian.guardian_name}</strong>{" "}
                        ({selectedStudent.guardian.relationship})
                      </p>
                      <p>
                        WhatsApp do responsável:{" "}
                        <strong>
                          {selectedStudent.guardian.guardian_whatsapp}
                        </strong>
                      </p>
                      <p>
                        Situação:{" "}
                        <strong className="uppercase text-amber-300">
                          {getGuardianStatusLabel(
                            selectedStudent.guardian.verification_status
                          )}
                        </strong>
                      </p>

                      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                        <Button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            applyPatch(
                              { guardian_verification_status: "verified" },
                              "Responsável legal aprovado pelo Adm Master"
                            )
                          }
                          className="ova-btn-cyber min-h-12 flex-1 font-mono text-sm font-bold uppercase"
                        >
                          <CheckCircle2 className="size-4" />
                          APROVAR_RESPONSÁVEL
                        </Button>
                        <Button
                          type="button"
                          disabled={saving}
                          variant="outline"
                          onClick={() =>
                            applyPatch(
                              { guardian_verification_status: "rejected" },
                              "Autorização do responsável recusada pelo Adm Master"
                            )
                          }
                          className="min-h-12 border-destructive/60 bg-destructive/15 px-5 font-mono text-sm font-bold uppercase text-red-200 hover:bg-destructive/25"
                        >
                          RECUSAR
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ABA 4: HISTÓRICO DE AUDITORIA E EXCLUSÃO */}
              {activeTab === "danger" && (
                <div className="space-y-6">
                  <div className="space-y-3 rounded-xl border border-secondary/35 bg-black/40 p-5">
                    <h3 className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-secondary">
                      HISTÓRICO DE ALTERAÇÕES (AUDITORIA)
                    </h3>
                    {studentAuditLogs.length === 0 ? (
                      <p className="text-base text-foreground/80">
                        Nenhuma alteração registrada para este aluno ainda.
                      </p>
                    ) : (
                      <ul className="space-y-2.5 text-sm">
                        {studentAuditLogs.map((log) => (
                          <li
                            key={log.id}
                            className="rounded-lg border border-secondary/25 bg-black/45 p-3"
                          >
                            <span className="font-mono font-bold uppercase text-amber-300">
                              [{getAuditActionLabel(log.action)}]
                            </span>{" "}
                            <span className="text-foreground">{log.reason}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-3 rounded-xl border border-amber-400/50 bg-amber-500/10 p-5">
                    <p className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-amber-300">
                      ARQUIVAMENTO REVERSÍVEL
                    </p>
                    <p className="text-sm text-foreground/85">
                      Oculta o aluno das listas ativas sem perder o histórico,
                      podendo ser restaurado depois.
                    </p>
                    <Button
                      type="button"
                      disabled={saving}
                      variant="outline"
                      onClick={() =>
                        applyPatch(
                          {
                            deleted_at: selectedStudent.deleted_at
                              ? null
                              : new Date().toISOString(),
                          },
                          selectedStudent.deleted_at
                            ? "Aluno restaurado pelo Adm Master"
                            : "Aluno arquivado pelo Adm Master"
                        )
                      }
                      className="min-h-12 w-full border-amber-400/60 bg-amber-500/15 font-mono text-sm font-bold uppercase text-amber-200 hover:bg-amber-500/25 sm:w-auto"
                    >
                      <Archive className="size-4" />
                      {selectedStudent.deleted_at
                        ? "RESTAURAR_ALUNO"
                        : "ARQUIVAR_ALUNO"}
                    </Button>
                  </div>

                  <div className="space-y-3.5 rounded-xl border border-destructive/65 bg-destructive/12 p-5">
                    <p className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-red-200">
                      EXCLUSÃO DEFINITIVA (IRREVERSÍVEL)
                    </p>
                    <p className="text-sm text-foreground/85">
                      Remove permanentemente a conta de acesso e os registros
                      vinculados. Para confirmar, digite{" "}
                      <strong>DELETAR</strong> ou o e-mail do aluno.
                    </p>
                    <Input
                      aria-label="Confirmação para exclusão definitiva"
                      placeholder={`Digite DELETAR ou ${selectedStudent.email}`}
                      value={hardDeleteConfirm}
                      onChange={(e) => setHardDeleteConfirm(e.target.value)}
                      className="ova-input-hud h-12 text-base"
                    />
                    <Input
                      aria-label="Motivo da exclusão para o histórico"
                      placeholder="Motivo para o histórico (opcional)"
                      value={auditReason}
                      onChange={(e) => setAuditReason(e.target.value)}
                      className="ova-input-hud h-12 text-base"
                    />
                    <Button
                      type="button"
                      disabled={saving || !hardDeleteConfirm.trim()}
                      variant="destructive"
                      onClick={handleHardDelete}
                      className="min-h-13 w-full font-mono text-sm font-bold uppercase tracking-[0.14em]"
                    >
                      <Trash2 className="size-4" />
                      EXCLUIR_DEFINITIVAMENTE
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
