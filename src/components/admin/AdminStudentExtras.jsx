import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  CheckCircle2,
  Mail,
  Package,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAccessStatusLabel } from "@/lib/domainLabels";
import { adminService, formatCurrencyBrl } from "@/services/adminService";
import { cohortEngagementService } from "@/services/cohortEngagementService";

/**
 * Painel de Múltiplas Matrículas + Pacotes/Combos Financeiros dentro do Drawer do Aluno.
 * Permite:
 * - Alternar qual matrícula/trilha está sendo gerenciada (bloqueio individual!)
 * - Matricular o estudante já cadastrado em uma nova trilha/turma com 1 clique
 * - Agrupar 2+ matrículas em um Pacote/Combo com desconto manual (mantendo bloqueio individual)
 */
export function StudentEnrollmentsAndBundlesPanel({
  student,
  cohorts = [],
  selectedEnrollmentId,
  onSelectEnrollment,
  adminId,
  isDevPreview,
  onReload,
}) {
  const [newCohortId, setNewCohortId] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [enrolling, setEnrolling] = useState(false);

  const [showBundleForm, setShowBundleForm] = useState(false);
  const [bundleName, setBundleName] = useState("");
  const [bundleDiscountBrl, setBundleDiscountBrl] = useState("0");
  const [bundleDueDay, setBundleDueDay] = useState("10");
  const [bundleNotes, setBundleNotes] = useState("");
  const [bundleEnrollmentIds, setBundleEnrollmentIds] = useState([]);
  const [savingBundle, setSavingBundle] = useState(false);

  const enrollments = Array.isArray(student?.enrollments)
    ? student.enrollments
    : [];
  const bundles = Array.isArray(student?.bundles) ? student.bundles : [];

  const enrolledCohortIds = new Set(enrollments.map((e) => e.cohort_id));
  const availableCohorts = cohorts.filter(
    (c) => !c.deleted_at && !enrolledCohortIds.has(c.id)
  );

  async function handleEnrollNewCohort(e) {
    e.preventDefault();
    if (!newCohortId) return;
    setEnrolling(true);
    try {
      await adminService.enrollStudentInCohort({
        isDevPreview,
        adminId,
        userId: student.id,
        cohortId: newCohortId,
        nextDueDate: newDueDate || null,
      });
      setNewCohortId("");
      setNewDueDate("");
      toast.success("ESTUDANTE_MATRICULADO_NA_NOVA_TRILHA");
      await onReload();
    } catch {
      toast.error("ERRO_AO_MATRICULAR_ESTUDANTE");
    } finally {
      setEnrolling(false);
    }
  }

  function toggleBundleEnrollment(enrId) {
    setBundleEnrollmentIds((prev) =>
      prev.includes(enrId) ? prev.filter((x) => x !== enrId) : [...prev, enrId]
    );
  }

  async function handleCreateBundle(e) {
    e.preventDefault();
    if (!bundleName.trim() || bundleEnrollmentIds.length < 2) {
      toast.error("INFORME_NOME_E_SELECIONE_AO_MENOS_2_MATRÍCULAS");
      return;
    }
    const baseTotal = enrollments
      .filter((enr) => bundleEnrollmentIds.includes(enr.id))
      .reduce((acc, enr) => acc + Number(enr.base_monthly_fee_cents || 17000), 0);
    const discNumeric = Number(String(bundleDiscountBrl).replace(",", "."));
    const discountCents =
      Number.isFinite(discNumeric) && discNumeric >= 0
        ? Math.round(discNumeric * 100)
        : 0;

    setSavingBundle(true);
    try {
      await adminService.saveBillingBundle({
        isDevPreview,
        adminId,
        userId: student.id,
        bundle: {
          name: bundleName.trim(),
          base_total_cents: baseTotal,
          discount_cents: discountCents,
          final_amount_cents: Math.max(0, baseTotal - discountCents),
          due_day: Math.max(1, Math.min(28, Number(bundleDueDay) || 10)),
          notes: bundleNotes.trim(),
        },
        enrollmentIds: bundleEnrollmentIds,
      });
      setBundleName("");
      setBundleDiscountBrl("0");
      setBundleNotes("");
      setBundleEnrollmentIds([]);
      setShowBundleForm(false);
      toast.success("PACOTE_CONSOLIDADO_CRIADO");
      await onReload();
    } catch {
      toast.error("ERRO_AO_CRIAR_PACOTE");
    } finally {
      setSavingBundle(false);
    }
  }

  async function handleDeleteBundle(bundleId) {
    try {
      await adminService.deleteBillingBundle({
        isDevPreview,
        adminId,
        userId: student.id,
        bundleId,
      });
      toast.success("PACOTE_DESFEITO_MATRÍCULAS_PRESERVADAS");
      await onReload();
    } catch {
      toast.error("ERRO_AO_REMOVER_PACOTE");
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-secondary/35 bg-black/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-secondary">
          TRILHAS / MATRÍCULAS DO ALUNO ({enrollments.length})
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          Selecione uma para gerenciar bloqueio individual
        </span>
      </div>

      {enrollments.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {enrollments.map((enr) => {
            const active = enr.id === selectedEnrollmentId;
            return (
              <button
                key={enr.id}
                type="button"
                onClick={() => onSelectEnrollment(enr.id)}
                className={`flex flex-col gap-1 rounded-lg border p-3 text-left transition-all ${
                  active
                    ? "border-secondary bg-secondary/15 shadow-[0_0_16px_rgba(0,245,255,0.2)]"
                    : "border-secondary/25 bg-black/40 hover:border-secondary/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-sm font-bold text-foreground">
                    {enr.cohort_name || "Sem turma"}
                  </span>
                  <Badge
                    variant="outline"
                    className="shrink-0 border-secondary/40 font-mono text-[10px] text-secondary"
                  >
                    {getAccessStatusLabel(enr.access_status)}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <span>{formatCurrencyBrl(enr.base_monthly_fee_cents)}</span>
                  {enr.bundle?.name && (
                    <span className="text-primary">• {enr.bundle.name}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Matricular aluno já cadastrado em nova trilha/turma */}
      {availableCohorts.length > 0 && (
        <form
          onSubmit={handleEnrollNewCohort}
          className="grid grid-cols-1 gap-2 border-t border-secondary/20 pt-3 sm:grid-cols-[1fr_auto_auto]"
        >
          <select
            aria-label="Selecionar nova turma para matricular aluno"
            value={newCohortId}
            onChange={(e) => setNewCohortId(e.target.value)}
            className="ova-input-hud h-10 rounded-md px-3 text-sm text-foreground"
          >
            <option value="">+ Matricular em nova trilha/turma...</option>
            {availableCohorts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
          <Input
            type="date"
            aria-label="Próximo vencimento da nova matrícula"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
            className="ova-input-hud h-10 w-full sm:w-40 text-xs"
          />
          <Button
            type="submit"
            disabled={enrolling || !newCohortId}
            size="sm"
            className="ova-btn-cyber h-10 px-3 font-mono text-xs uppercase tracking-[0.12em]"
          >
            <Plus className="size-3.5" />
            VINCULAR
          </Button>
        </form>
      )}

      {/* Pacotes / Combos consolidados com desconto manual */}
      <div className="space-y-2.5 border-t border-secondary/20 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
            <Package className="size-3.5" />
            PACOTES / COMBOS FINANCEIROS ({bundles.length})
          </span>
          {enrollments.length >= 2 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setShowBundleForm((v) => !v)}
              className="h-8 border-primary/50 bg-primary/10 font-mono text-[11px] uppercase text-primary hover:bg-primary/20"
            >
              {showBundleForm ? "FECHAR" : "+ NOVO_PACOTE"}
            </Button>
          )}
        </div>

        {bundles.map((b) => (
          <div
            key={b.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs"
          >
            <div>
              <p className="font-mono font-bold text-primary">{b.name}</p>
              <p className="text-foreground/85">
                Base {formatCurrencyBrl(b.base_total_cents)} − Desconto{" "}
                {formatCurrencyBrl(b.discount_cents)} ={" "}
                <strong className="text-[#c4ff00]">
                  {formatCurrencyBrl(b.final_amount_cents)}/mês
                </strong>{" "}
                (dia {b.due_day})
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleDeleteBundle(b.id)}
              className="h-8 border-destructive/50 bg-destructive/15 px-2.5 font-mono text-[11px] text-red-200 hover:bg-destructive/25"
            >
              <Trash2 className="size-3" />
              DESFAZER
            </Button>
          </div>
        ))}

        {showBundleForm && (
          <form
            onSubmit={handleCreateBundle}
            className="space-y-3 rounded-lg border border-primary/45 bg-black/55 p-3.5 text-xs"
          >
            <p className="text-foreground/80">
              Agrupe 2+ matrículas num único pagamento com desconto manual — o
              bloqueio por atraso continua individual por trilha.
            </p>
            <div className="space-y-1.5">
              {enrollments.map((enr) => (
                <label
                  key={enr.id}
                  className="flex cursor-pointer items-center gap-2 rounded border border-secondary/20 bg-black/35 px-2.5 py-1.5"
                >
                  <input
                    type="checkbox"
                    checked={bundleEnrollmentIds.includes(enr.id)}
                    onChange={() => toggleBundleEnrollment(enr.id)}
                    className="size-4 accent-primary"
                  />
                  <span className="flex-1 font-mono text-foreground">
                    {enr.cohort_name}
                  </span>
                  <span className="font-mono text-secondary">
                    {formatCurrencyBrl(enr.base_monthly_fee_cents)}
                  </span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Input
                placeholder="Nome (ex.: Combo Neon + C)"
                value={bundleName}
                onChange={(e) => setBundleName(e.target.value)}
                className="ova-input-hud h-9 text-xs sm:col-span-2"
                required
              />
              <Input
                type="number"
                min={1}
                max={28}
                placeholder="Dia venc."
                value={bundleDueDay}
                onChange={(e) => setBundleDueDay(e.target.value)}
                className="ova-input-hud h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="Desconto do pacote (R$)"
                value={bundleDiscountBrl}
                onChange={(e) => setBundleDiscountBrl(e.target.value)}
                className="ova-input-hud h-9 text-xs"
              />
              <Input
                placeholder="Observação do acordo (opcional)"
                value={bundleNotes}
                onChange={(e) => setBundleNotes(e.target.value)}
                className="ova-input-hud h-9 text-xs"
              />
            </div>

            <Button
              type="submit"
              disabled={savingBundle}
              className="ova-btn-cyber h-9 w-full font-mono text-xs uppercase tracking-[0.14em]"
            >
              SALVAR_PACOTE_CONSOLIDADO
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

StudentEnrollmentsAndBundlesPanel.propTypes = {
  student: PropTypes.object.isRequired,
  cohorts: PropTypes.array,
  selectedEnrollmentId: PropTypes.string,
  onSelectEnrollment: PropTypes.func.isRequired,
  adminId: PropTypes.string,
  isDevPreview: PropTypes.bool,
  onReload: PropTypes.func.isRequired,
};

/**
 * Painel de Mensagens Diretas enviadas pelo Adm Master para um aluno específico.
 */
export function StudentDirectMessagesPanel({
  student,
  adminId,
  isDevPreview,
}) {
  const [messages, setMessages] = useState([]);
  const [kind, setKind] = useState("notice");
  const [cohortId, setCohortId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [actionLabel, setActionLabel] = useState("");
  const [actionUrl, setActionUrl] = useState("");
  const [sending, setSending] = useState(false);

  const studentId = student?.id ?? null;
  const enrollments = Array.isArray(student?.enrollments)
    ? student.enrollments
    : [];

  useEffect(() => {
    if (!studentId) return;
    let active = true;
    cohortEngagementService
      .loadAdminStudentMessages({ userId: studentId, isDevPreview })
      .then((list) => {
        if (active) setMessages(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [studentId, isDevPreview]);

  async function handleSend(e) {
    e.preventDefault();
    if (!title.trim() || !studentId) return;
    setSending(true);
    try {
      const created = await cohortEngagementService.sendStudentMessage({
        isDevPreview,
        adminId,
        userId: studentId,
        cohortId: cohortId || null,
        kind,
        title,
        body,
        actionLabel,
        actionUrl,
      });
      setMessages((prev) => [created, ...prev]);
      setTitle("");
      setBody("");
      setActionLabel("");
      setActionUrl("");
      toast.success("MENSAGEM_DIRETA_ENVIADA_AO_ALUNO");
    } catch {
      toast.error("ERRO_AO_ENVIAR_MENSAGEM_DIRETA");
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(messageId) {
    try {
      await cohortEngagementService.deleteStudentMessage({
        messageId,
        isDevPreview,
      });
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      toast.success("MENSAGEM_REMOVIDA");
    } catch {
      toast.error("ERRO_AO_REMOVER_MENSAGEM");
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSend}
        className="space-y-3.5 rounded-xl border border-primary/45 bg-black/45 p-5"
      >
        <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-[0.14em] text-primary">
          <Mail className="size-4" />
          ENVIAR_MENSAGEM_DIRETA_PARA_ESTE_ALUNO
        </div>
        <p className="text-sm text-foreground/80">
          Aparece com destaque no topo da tela principal (Visão Geral) apenas
          para <strong>{student.full_name || student.email}</strong>.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label className="font-mono text-xs uppercase text-secondary">
              Tipo
            </Label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className="ova-input-hud h-11 rounded-md px-3 text-sm text-foreground"
            >
              <option value="notice">Recado / Feedback</option>
              <option value="mission">Desafio Individual</option>
              <option value="alert">Alerta Importante</option>
            </select>
          </div>

          <div className="grid gap-1.5">
            <Label className="font-mono text-xs uppercase text-secondary">
              Trilha/Turma (opcional)
            </Label>
            <select
              value={cohortId}
              onChange={(e) => setCohortId(e.target.value)}
              className="ova-input-hud h-11 rounded-md px-3 text-sm text-foreground"
            >
              <option value="">Geral (Code Wave)</option>
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.cohort_id}>
                  {enr.cohort_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label className="font-mono text-xs uppercase text-secondary">
            Título da mensagem *
          </Label>
          <Input
            placeholder="Ex.: Feedback sobre seu PR no módulo de Express"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="ova-input-hud h-11 text-base"
            required
          />
        </div>

        <div className="grid gap-1.5">
          <Label className="font-mono text-xs uppercase text-secondary">
            Mensagem completa
          </Label>
          <textarea
            rows={3}
            placeholder="Escreva a orientação individual para este estudante..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="ova-input-hud w-full rounded-md p-3 text-sm text-foreground"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            placeholder="Texto do botão (ex.: Revisar aula)"
            value={actionLabel}
            onChange={(e) => setActionLabel(e.target.value)}
            className="ova-input-hud h-10 text-sm"
          />
          <Input
            placeholder="Link opcional (/trilha/express ou https://...)"
            value={actionUrl}
            onChange={(e) => setActionUrl(e.target.value)}
            className="ova-input-hud h-10 text-sm"
          />
        </div>

        <Button
          type="submit"
          disabled={sending}
          className="ova-btn-cyber min-h-12 w-full font-mono text-sm font-bold uppercase tracking-[0.14em]"
        >
          <Send className="size-4" />
          {sending ? "ENVIANDO..." : "ENVIAR_MENSAGEM_DIRETA"}
        </Button>
      </form>

      <div className="space-y-2.5">
        <div className="font-mono text-xs uppercase tracking-[0.16em] text-secondary">
          HISTÓRICO DE MENSAGENS DIRETAS ({messages.length})
        </div>

        {messages.length === 0 ? (
          <p className="rounded-xl border border-dashed border-secondary/25 bg-black/30 p-4 text-center text-sm text-muted-foreground">
            Nenhuma mensagem individual enviada para este aluno ainda.
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="flex flex-col gap-2 rounded-xl border border-secondary/25 bg-black/40 p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={
                      msg.is_read
                        ? "border-[#c4ff00]/55 bg-[#c4ff00]/12 font-mono text-[10px] text-[#c4ff00]"
                        : "border-primary/55 bg-primary/15 font-mono text-[10px] text-primary"
                    }
                  >
                    {msg.is_read ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="size-3" /> LIDA
                      </span>
                    ) : (
                      "NÃO_LIDA"
                    )}
                  </Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    {new Date(msg.created_at).toLocaleDateString("pt-BR")}
                  </span>
                </div>
                <p className="font-mono text-sm font-bold text-foreground">
                  {msg.title}
                </p>
                {msg.body && (
                  <p className="text-xs leading-relaxed text-foreground/80">
                    {msg.body}
                  </p>
                )}
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleDelete(msg.id)}
                className="h-9 shrink-0 border-destructive/45 bg-destructive/12 px-2.5 text-red-200 hover:bg-destructive/25"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

StudentDirectMessagesPanel.propTypes = {
  student: PropTypes.object.isRequired,
  adminId: PropTypes.string,
  isDevPreview: PropTypes.bool,
};
