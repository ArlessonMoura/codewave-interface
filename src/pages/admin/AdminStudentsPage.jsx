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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";
import { adminService, formatCurrencyBrl } from "@/services/adminService";

const FILTERS = [
  { id: "all", label: "Todos" },
  { id: "active", label: "Ativos" },
  { id: "overdue", label: "Em Atraso / Bloq." },
  { id: "referrals", label: "Alerta Indicação" },
  { id: "minors", label: "Menores < 18" },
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
  const [activeTab, setActiveTab] = useState("access");

  // Estados editáveis no Drawer do aluno selecionado
  const [discountInputBrl, setDiscountInputBrl] = useState("0");
  const [discountNotes, setDiscountNotes] = useState("");
  const [hardDeleteConfirm, setHardDeleteConfirm] = useState("");
  const [auditReason, setAuditReason] = useState("");
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const data = await adminService.loadSnapshot({ isDevPreview });
    setSnapshot(data);
  }, [isDevPreview]);

  useEffect(() => {
    let active = true;
    adminService.loadSnapshot({ isDevPreview }).then((data) => {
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

  function openStudent(student) {
    setSelectedId(student.id);
    setActiveTab("access");
    setDiscountInputBrl(
      String(((student.applied_discount_cents ?? 0) / 100).toFixed(2))
    );
    setDiscountNotes(student.discount_notes ?? "");
    setHardDeleteConfirm("");
    setAuditReason("");
    setSearchParams({ aluno: student.id }, { replace: true });
  }

  function closeDrawer() {
    setSelectedId(null);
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
        patch,
        reason: reason || auditReason || "Alteração pelo Adm Master",
      });
      await reload();
      toast.success("ESTADO_ATUALIZADO_E_AUDITADO");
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
        reason: auditReason || "Exclusão permanente solicitada pelo Adm Master",
      });
      await reload();
      closeDrawer();
      toast.success("CONTA_EXCLUÍDA_PERMANENTEMENTE_E_AUDITADA");
    } catch (error) {
      toast.error(
        error?.message === "CONFIRMAÇÃO_INVÁLIDA"
          ? "DIGITE 'DELETAR' OU O E-MAIL DO ALUNO PARA CONFIRMAR"
          : "ERRO_AO_EXCLUIR_PERMANENTEMENTE"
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
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.24em] text-amber-300">
            GOV.02 // CONTROLE_TOTAL_DE_ESTADOS_E_DESCONTOS
          </div>
          <h1 className="ova-chromatic-title font-mono text-3xl font-bold tracking-[0.12em]">
            ALUNOS_E_FINANCEIRO
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
          <Input
            placeholder="Buscar aluno, e-mail ou turma..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ova-input-hud h-10 pl-9 text-sm"
          />
        </div>
      </div>

      {/* Filtros rápidos */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f.id}
            type="button"
            size="sm"
            variant={filter === f.id ? "default" : "outline"}
            onClick={() => setFilter(f.id)}
            className={
              filter === f.id
                ? "ova-btn-cyber font-mono text-xs uppercase tracking-[0.16em]"
                : "border-secondary/35 bg-black/30 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-secondary"
            }
          >
            {f.label}
          </Button>
        ))}
      </div>

      {/* Lista / Tabela de Estudantes */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardContent className="divide-y divide-secondary/15 p-0">
          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center font-mono text-sm text-muted-foreground">
              NENHUM_ESTUDANTE_ENCONTRADO_NESTE_FILTRO
            </div>
          ) : (
            filteredStudents.map((stu) => {
              const statusColor = stu.deleted_at
                ? "border-muted bg-muted/20 text-muted-foreground"
                : stu.computedAccess.isBlocked
                  ? "border-destructive/60 bg-destructive/15 text-destructive"
                  : stu.computedAccess.status === "grace_period"
                    ? "border-amber-400/60 bg-amber-500/12 text-amber-300"
                    : "border-[#c4ff00]/55 bg-[#c4ff00]/12 text-[#c4ff00]";

              return (
                <div
                  key={stu.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-secondary/6 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">
                        {stu.full_name || "Sem nome"}
                      </span>
                      <Badge
                        variant="outline"
                        className={`font-mono text-[10px] uppercase tracking-[0.16em] ${statusColor}`}
                      >
                        {stu.deleted_at
                          ? "ARQUIVADO"
                          : stu.manual_access_override
                            ? "OVERRIDE_ATIVO"
                            : stu.computedAccess.status}
                      </Badge>
                      {stu.is_minor && (
                        <Badge
                          variant="outline"
                          className="border-amber-400/55 bg-amber-500/12 font-mono text-[10px] text-amber-300"
                        >
                          MENOR ({stu.guardian?.verification_status || "pendente"})
                        </Badge>
                      )}
                      {stu.referral_alert === "eligible_needs_apply" && (
                        <Badge
                          variant="outline"
                          className="border-[#c4ff00]/60 bg-[#c4ff00]/12 font-mono text-[10px] text-[#c4ff00]"
                        >
                          🟢 2+ INDICAÇÕES ATIVAS
                        </Badge>
                      )}
                      {stu.referral_alert ===
                        "lost_eligibility_needs_review" && (
                        <Badge
                          variant="outline"
                          className="border-destructive/60 bg-destructive/15 font-mono text-[10px] text-destructive"
                        >
                          🔴 REVISAR DESCONTO
                        </Badge>
                      )}
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">
                      {stu.email} • {stu.cohort_name} • Progresso{" "}
                      <span className="text-secondary">{stu.progress_pct}%</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-left font-mono text-xs lg:text-right">
                      <p className="text-foreground">
                        {formatCurrencyBrl(stu.net_monthly_cents)}/mês
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Desconto manual:{" "}
                        <span className="text-amber-300">
                          {formatCurrencyBrl(stu.applied_discount_cents)}
                        </span>
                      </p>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => openStudent(stu)}
                      className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.16em]"
                    >
                      <SlidersHorizontal className="size-3.5" />
                      GERENCIAR
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Drawer Soberano de Edição/Override/Desconto/Exclusão */}
      <Sheet open={Boolean(selectedStudent)} onOpenChange={(o) => !o && closeDrawer()}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto border-l border-secondary/35 bg-[#0c0520]/95 p-6 backdrop-blur-xl sm:max-w-xl"
        >
          {selectedStudent && (
            <div className="space-y-5">
              <SheetHeader className="space-y-1 p-0 text-left">
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-amber-300">
                  GOVERNANÇA_SOBERANA // {selectedStudent.cohort_name}
                </div>
                <SheetTitle className="font-mono text-2xl text-foreground">
                  {selectedStudent.full_name}
                </SheetTitle>
                <SheetDescription className="font-mono text-xs text-secondary">
                  {selectedStudent.email} • {selectedStudent.phone || "Sem telefone"}
                </SheetDescription>
              </SheetHeader>

              {/* Abas do Drawer */}
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {[
                  { id: "access", label: "Estados" },
                  { id: "finance", label: "Desconto" },
                  { id: "profile", label: "Cadastro" },
                  { id: "danger", label: "Auditoria/Del" },
                ].map((tab) => (
                  <Button
                    key={tab.id}
                    type="button"
                    size="sm"
                    variant={activeTab === tab.id ? "default" : "outline"}
                    onClick={() => setActiveTab(tab.id)}
                    className={
                      activeTab === tab.id
                        ? "ova-btn-cyber font-mono text-[11px] uppercase"
                        : "border-secondary/30 bg-black/35 font-mono text-[11px] uppercase text-muted-foreground"
                    }
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>

              {/* ABA 1: ESTADOS & OVERRIDES */}
              {activeTab === "access" && (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label className="font-mono text-xs uppercase tracking-[0.18em] text-secondary">
                      status_de_acesso (qualquer estado editável)
                    </Label>
                    <select
                      disabled={saving}
                      value={selectedStudent.access_status}
                      onChange={(e) =>
                        applyPatch(
                          { access_status: e.target.value },
                          `Alteração manual de access_status para ${e.target.value}`
                        )
                      }
                      className="ova-input-hud h-10 rounded-md px-3 font-mono text-xs text-foreground"
                    >
                      <option value="active">active (Liberado)</option>
                      <option value="grace_period">grace_period (Atraso 1–10d)</option>
                      <option value="blocked_overdue">blocked_overdue (Bloq. Inadimplência)</option>
                      <option value="blocked_manual">blocked_manual (Bloq. Manual Adm)</option>
                      <option value="alumni_active">alumni_active (+1 ano pós-curso)</option>
                      <option value="expired_post_grad">expired_post_grad (Expirado)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
                          `Toggle manual_access_override -> ${!selectedStudent.manual_access_override}`
                        )
                      }
                      className="h-auto justify-between border-secondary/40 bg-secondary/10 px-3 py-2.5 text-left font-mono text-xs"
                    >
                      <span>Override Manual</span>
                      <span className="text-[#c4ff00]">
                        {selectedStudent.manual_access_override ? "ON" : "OFF"}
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
                            ? "Curso principal marcado como 100% concluído (+1 ano de acesso)"
                            : "Conclusão do curso principal revertida"
                        );
                      }}
                      className="h-auto justify-between border-primary/40 bg-primary/10 px-3 py-2.5 text-left font-mono text-xs"
                    >
                      <span>Curso Principal 100%</span>
                      <span className="text-secondary">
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
                          `Módulo Especial alterado para ${!selectedStudent.has_extra_module}`
                        )
                      }
                      className="h-auto justify-between border-amber-400/45 bg-amber-500/10 px-3 py-2.5 text-left font-mono text-xs"
                    >
                      <span>Módulo Especial</span>
                      <span className="text-amber-300">
                        {selectedStudent.has_extra_module ? "LIBERADO" : "TRAVADO"}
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
                              ? "PAGA"
                              : "PENDENTE"
                          }`
                        )
                      }
                      className="h-auto justify-between border-[#c4ff00]/45 bg-[#c4ff00]/10 px-3 py-2.5 text-left font-mono text-xs"
                    >
                      <span>Mensalidade Mês</span>
                      <span className="text-[#c4ff00]">
                        {selectedStudent.paid_current_month ? "PAGA" : "PENDENTE"}
                      </span>
                    </Button>
                  </div>
                </div>
              )}

              {/* ABA 2: INDICAÇÕES E DESCONTO 100% MANUAL (BR-022) */}
              {activeTab === "finance" && (
                <form
                  onSubmit={handleSaveManualDiscount}
                  className="space-y-4"
                >
                  <div className="rounded-xl border border-secondary/30 bg-black/35 p-4 text-xs">
                    <div className="mb-2 flex items-center gap-2 font-mono uppercase tracking-[0.18em] text-secondary">
                      <Percent className="size-4" />
                      INDICADOR_DE_ELEGIBILIDADE (DECISÃO 100% MANUAL)
                    </div>
                    <p>
                      Indicado por:{" "}
                      <strong className="text-foreground">
                        {selectedStudent.referred_by_name || "Sem indicação"}
                      </strong>
                    </p>
                    <p className="mt-1">
                      Indicados deste aluno:{" "}
                      <strong className="text-[#c4ff00]">
                        {selectedStudent.active_referred_count} ativos
                      </strong>{" "}
                      /{" "}
                      <strong className="text-destructive">
                        {selectedStudent.inactive_referred_count} saíram
                      </strong>
                    </p>
                    <p className="mt-2 text-muted-foreground">
                      Regra BR-022: o sistema nunca aplica nem remove descontos
                      sozinho. Defina abaixo o valor manual em reais.
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="adm-discount-brl"
                      className="font-mono text-xs uppercase tracking-[0.18em] text-amber-300"
                    >
                      valor_do_desconto_manual (R$)
                    </Label>
                    <Input
                      id="adm-discount-brl"
                      type="number"
                      step="0.01"
                      min="0"
                      value={discountInputBrl}
                      onChange={(e) => setDiscountInputBrl(e.target.value)}
                      className="ova-input-hud h-11 font-mono"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="adm-discount-notes"
                      className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                    >
                      justificativa_do_desconto
                    </Label>
                    <Input
                      id="adm-discount-notes"
                      placeholder="Ex.: 2 indicações ativas na Turma 01"
                      value={discountNotes}
                      onChange={(e) => setDiscountNotes(e.target.value)}
                      className="ova-input-hud h-11"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="submit"
                      disabled={saving}
                      className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.18em]"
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
                      className="border-destructive/50 bg-destructive/10 font-mono text-xs uppercase tracking-[0.16em] text-destructive"
                    >
                      ZERAR_DESCONTO
                    </Button>
                  </div>
                </form>
              )}

              {/* ABA 3: CADASTRO & LEGALIZAÇÃO MENOR (< 18) */}
              {activeTab === "profile" && (
                <div className="space-y-4 text-xs">
                  <div className="space-y-1.5 rounded-xl border border-secondary/25 bg-black/30 p-4">
                    <p>
                      <span className="font-mono text-muted-foreground">
                        TELEFONE:{" "}
                      </span>
                      {selectedStudent.phone || "—"}{" "}
                      {selectedStudent.has_whatsapp ? "(WhatsApp)" : "(Sem WhatsApp)"}
                    </p>
                    <p>
                      <span className="font-mono text-muted-foreground">
                        NASCIMENTO:{" "}
                      </span>
                      {selectedStudent.birth_date || "—"}{" "}
                      {selectedStudent.is_minor ? "(Menor de 18 anos)" : "(Maior)"}
                    </p>
                    <p>
                      <span className="font-mono text-muted-foreground">
                        CIDADE/UF:{" "}
                      </span>
                      {selectedStudent.address_city || "—"} /{" "}
                      {selectedStudent.address_state || "—"}
                    </p>
                  </div>

                  {selectedStudent.is_minor && selectedStudent.guardian && (
                    <div className="space-y-3 rounded-xl border border-amber-400/50 bg-amber-500/8 p-4">
                      <div className="flex items-center gap-2 font-mono uppercase tracking-[0.18em] text-amber-300">
                        <ShieldAlert className="size-4" />
                        RESPONSÁVEL_LEGAL (LGPD ART. 14)
                      </div>
                      <p>
                        Nome:{" "}
                        <strong>{selectedStudent.guardian.guardian_name}</strong>{" "}
                        ({selectedStudent.guardian.relationship})
                      </p>
                      <p>
                        WhatsApp:{" "}
                        <strong>
                          {selectedStudent.guardian.guardian_whatsapp}
                        </strong>
                      </p>
                      <p>
                        Status:{" "}
                        <strong className="uppercase text-amber-300">
                          {selectedStudent.guardian.verification_status}
                        </strong>
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          disabled={saving}
                          onClick={() =>
                            applyPatch(
                              { guardian_verification_status: "verified" },
                              "Responsável legal validado pelo Adm Master"
                            )
                          }
                          className="ova-btn-cyber font-mono text-[11px] uppercase"
                        >
                          <CheckCircle2 className="size-3.5" />
                          APROVAR_RESPONSÁVEL
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={saving}
                          variant="outline"
                          onClick={() =>
                            applyPatch(
                              { guardian_verification_status: "rejected" },
                              "Autorização de responsável rejeitada pelo Adm Master"
                            )
                          }
                          className="border-destructive/50 bg-destructive/10 font-mono text-[11px] uppercase text-destructive"
                        >
                          REJEITAR
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ABA 4: ZONA DE PERIGO (SOFT/HARD DELETE) + AUDITORIA */}
              {activeTab === "danger" && (
                <div className="space-y-5">
                  <div className="space-y-2 rounded-xl border border-secondary/25 bg-black/30 p-4">
                    <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-secondary">
                      TRILHA_DE_AUDITORIA (admin_audit_logs)
                    </h3>
                    {studentAuditLogs.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        Sem alterações registradas para este usuário ainda.
                      </p>
                    ) : (
                      <ul className="space-y-2 text-xs">
                        {studentAuditLogs.map((log) => (
                          <li
                            key={log.id}
                            className="rounded border border-secondary/20 bg-black/40 p-2"
                          >
                            <span className="font-mono uppercase text-amber-300">
                              [{log.action}]
                            </span>{" "}
                            <span className="text-foreground">{log.reason}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-3 rounded-xl border border-amber-400/40 bg-amber-500/8 p-4">
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-amber-300">
                      SOFT DELETE (ARQUIVAMENTO REVERSÍVEL)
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
                            ? "Perfil restaurado pelo Adm Master"
                            : "Perfil arquivado (soft delete) pelo Adm Master"
                        )
                      }
                      className="border-amber-400/50 bg-amber-500/12 font-mono text-xs uppercase text-amber-200"
                    >
                      <Archive className="size-3.5" />
                      {selectedStudent.deleted_at
                        ? "RESTAURAR_ALUNO"
                        : "ARQUIVAR_ALUNO"}
                    </Button>
                  </div>

                  <div className="space-y-3 rounded-xl border border-destructive/55 bg-destructive/10 p-4">
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-destructive">
                      HARD DELETE PERMANENTE (auth.users + CASCADE)
                    </p>
                    <Input
                      placeholder={`Digite DELETAR ou ${selectedStudent.email}`}
                      value={hardDeleteConfirm}
                      onChange={(e) => setHardDeleteConfirm(e.target.value)}
                      className="ova-input-hud h-10 text-xs"
                    />
                    <Input
                      placeholder="Motivo para auditoria (opcional)"
                      value={auditReason}
                      onChange={(e) => setAuditReason(e.target.value)}
                      className="ova-input-hud h-10 text-xs"
                    />
                    <Button
                      type="button"
                      disabled={saving || !hardDeleteConfirm.trim()}
                      variant="destructive"
                      onClick={handleHardDelete}
                      className="w-full font-mono text-xs uppercase tracking-[0.18em]"
                    >
                      <Trash2 className="size-3.5" />
                      EXCLUIR_PERMANENTEMENTE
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
