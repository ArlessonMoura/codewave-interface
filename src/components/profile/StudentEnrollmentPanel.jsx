import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  CalendarClock,
  Gift,
  GraduationCap,
  Layers,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { COURSE_META } from "@/lib/catalogConstants";
import { formatScheduleSummary } from "@/lib/cohortSchedule";
import { getAccessStatusLabel } from "@/lib/domainLabels";
import { cohortEngagementService } from "@/services/cohortEngagementService";

function formatDateBr(dateStr) {
  if (!dateStr) return "—";
  const parsed = dateStr.includes("T")
    ? new Date(dateStr)
    : new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("pt-BR");
}

function formatCentsBrl(cents = 0) {
  return (Number(cents || 0) / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function StudentEnrollmentPanel() {
  const {
    profile,
    enrollment,
    enrollments,
    bundles,
    accessState,
    multiAccess,
    isDevPreview,
  } = useAuth();
  const [referrals, setReferrals] = useState({
    total_referred: 0,
    active_referred: 0,
    eligible_batches: 0,
  });

  useEffect(() => {
    let active = true;
    cohortEngagementService
      .loadMyReferralSummary({ isDevPreview })
      .then((res) => {
        if (active && res) setReferrals(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  if (!profile) return null;

  const list =
    Array.isArray(enrollments) && enrollments.length > 0
      ? enrollments
      : enrollment
        ? [enrollment]
        : [];
  const activeBundles = Array.isArray(bundles)
    ? bundles.filter((b) => b.status === "active")
    : [];

  const activeReferred = referrals.active_referred;
  const remainderToNextBatch = activeReferred % COURSE_META.referralBatchSize;
  const neededForNext =
    remainderToNextBatch === 0
      ? COURSE_META.referralBatchSize
      : COURSE_META.referralBatchSize - remainderToNextBatch;

  const studentName = profile.full_name?.trim() || "um estudante";
  const referralShareText = encodeURIComponent(
    `Olá! Sou ${studentName}, estudante da Code Wave, e quero indicar um amigo para as trilhas de formação (${COURSE_META.sourceUrl}). Segue o nome e contato do indicado: `
  );
  const whatsappReferralUrl = `https://wa.me/${COURSE_META.whatsappNumber}?text=${referralShareText}`;

  return (
    <div className="space-y-5">
      {/* Card 1: Resumo de Todas as Matrículas / Trilhas do Estudante */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-2 px-6 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-secondary/85">
              CAD.01 // ステータス // MATRÍCULAS_E_ACESSO
            </div>
            <CardTitle className="font-mono text-2xl tracking-wider text-foreground">
              {profile.full_name || "Estudante"}
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {profile.phone || "Telefone não informado"}{" "}
              {profile.has_whatsapp ? "• WhatsApp ativo" : ""} • {list.length}{" "}
              {list.length === 1 ? "trilha matriculada" : "trilhas matriculadas"}
            </CardDescription>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-secondary/40 bg-secondary/10 font-mono text-xs uppercase tracking-[0.16em] text-secondary hover:bg-secondary/20"
          >
            <Link to="/completar-perfil">ATUALIZAR_CADASTRO</Link>
          </Button>
        </CardHeader>

        <CardContent className="space-y-4 border-t border-secondary/20 px-6 py-5 text-sm">
          {/* Pacotes / Combos Financeiros ativos, se houver */}
          {activeBundles.length > 0 && (
            <div className="space-y-2">
              {activeBundles.map((bundle) => (
                <div
                  key={bundle.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/45 bg-primary/10 px-4 py-3"
                >
                  <div className="flex items-start gap-2.5">
                    <Package className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div>
                      <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
                        PACOTE_CONSOLIDADO: {bundle.name}
                      </p>
                      <p className="text-xs text-foreground/85">
                        Valor final:{" "}
                        <strong>{formatCentsBrl(bundle.final_amount_cents)}</strong>
                        {bundle.discount_cents > 0 && (
                          <>
                            {" "}
                            (desconto de{" "}
                            {formatCentsBrl(bundle.discount_cents)})
                          </>
                        )}{" "}
                        • Vencimento dia {bundle.due_day}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-primary/50 font-mono text-[11px] text-primary"
                  >
                    BLOQUEIO_INDIVIDUAL_POR_TRILHA
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {list.length === 0 ? (
            <div className="rounded-xl border border-dashed border-secondary/35 bg-black/30 p-5 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Nenhuma matrícula ativa vinculada ainda.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {list.map((enr) => {
                const enrCohort = enr.cohort ?? null;
                const enrState =
                  multiAccess?.byEnrollmentId?.[enr.id] ?? accessState;
                const appliedDiscountCents = Number(
                  enr.applied_discount_cents ?? 0
                );
                const journeyTitle =
                  enrCohort?.journey?.name ||
                  enrCohort?.name ||
                  "Trilha Code Wave";

                return (
                  <div
                    key={enr.id}
                    className={`space-y-3 rounded-xl border p-4 ${
                      enrState?.isBlocked
                        ? "border-destructive/50 bg-destructive/8"
                        : "border-secondary/25 bg-black/35"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-secondary/15 pb-2.5">
                      <div className="flex items-center gap-2">
                        <Layers className="size-4 text-secondary" />
                        <span className="font-mono text-base font-bold text-foreground">
                          {journeyTitle}
                        </span>
                        {enr.bundle?.name && (
                          <Badge
                            variant="outline"
                            className="border-primary/45 bg-primary/12 font-mono text-[10px] text-primary"
                          >
                            {enr.bundle.name}
                          </Badge>
                        )}
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          enrState?.isBlocked
                            ? "border-destructive/60 bg-destructive/15 font-mono text-[11px] text-red-200"
                            : "border-[#c4ff00]/60 bg-[#c4ff00]/12 font-mono text-[11px] text-[#c4ff00]"
                        }
                      >
                        {getAccessStatusLabel(enrState?.status)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="space-y-1 rounded-lg border border-secondary/15 bg-black/35 p-3">
                        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                          <GraduationCap className="size-3.5 text-secondary" />
                          Turma & Grade
                        </span>
                        <p className="font-mono text-xs font-bold text-foreground">
                          {enrCohort
                            ? `${enrCohort.code} — ${enrCohort.name}`
                            : "A definir"}
                        </p>
                        {enrCohort?.class_schedule?.length > 0 && (
                          <p className="text-xs text-secondary/90">
                            {formatScheduleSummary(enrCohort.class_schedule)}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1 rounded-lg border border-secondary/15 bg-black/35 p-3">
                        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                          <ShieldCheck className="size-3.5 text-[#c4ff00]" />
                          Vencimento
                        </span>
                        <p className="font-mono text-xs font-bold text-foreground">
                          {formatDateBr(enr.next_due_date)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Tolerância: 10 dias por trilha.
                        </p>
                      </div>

                      <div className="space-y-1 rounded-lg border border-secondary/15 bg-black/35 p-3">
                        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                          <Gift className="size-3.5 text-primary" />
                          Desconto Individual
                        </span>
                        <p className="font-mono text-xs font-bold text-primary">
                          {appliedDiscountCents > 0
                            ? `- ${formatCentsBrl(appliedDiscountCents)} / mês`
                            : enr.bundle
                              ? "No pacote consolidado"
                              : "Sem desconto ativo"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Aplicação manual pelo Adm.
                        </p>
                      </div>

                      <div className="space-y-1 rounded-lg border border-secondary/15 bg-black/35 p-3">
                        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                          <CalendarClock className="size-3.5 text-secondary" />
                          Pós-Conclusão (+1 ano)
                        </span>
                        <p className="font-mono text-xs font-bold text-foreground">
                          {enr.completed_main_bootcamp &&
                          enr.platform_access_until
                            ? `Até ${formatDateBr(enr.platform_access_until)}`
                            : "+1 ano após concluir"}
                        </p>
                        <div className="flex items-center gap-1 pt-0.5 text-[11px] text-amber-300">
                          <Sparkles className="size-3" />
                          {enrState?.canAccessExtra
                            ? "Extra habilitado"
                            : enrState?.canRequestExtra
                              ? "Extra liberável"
                              : "Extra: após 100%"}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Card 2: Programa de Indicações (100% transparente, desconto manual BR-022) */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
              IND.01 // リンク // PROGRAMA_DE_INDICAÇÃO
            </div>
            <CardTitle className="font-mono text-2xl tracking-wider text-foreground">
              MINHAS_INDICAÇÕES
            </CardTitle>
            <CardDescription className="text-xs text-foreground/80">
              A cada <strong>2 amigos com matrícula ativa</strong> indicados por
              você, você fica elegível a análise manual de desconto pela
              coordenação da Code Wave.
            </CardDescription>
          </div>

          <a
            href={whatsappReferralUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ova-btn-cyber inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 font-mono text-xs font-bold uppercase tracking-[0.14em]"
          >
            <MessageCircle className="size-4" />
            INDICAR_NO_WHATSAPP
          </a>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-3 border-t border-secondary/20 px-6 py-5 sm:grid-cols-3">
          <div className="rounded-xl border border-secondary/25 bg-black/35 p-3.5">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <Users className="size-3.5 text-secondary" />
              Indicações Ativas
            </span>
            <p className="mt-1 font-mono text-2xl font-bold text-secondary">
              {activeReferred}
            </p>
            <p className="text-xs text-muted-foreground">
              Total cadastradas: {referrals.total_referred}
            </p>
          </div>

          <div className="rounded-xl border border-secondary/25 bg-black/35 p-3.5">
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Pares Elegíveis (2 em 2)
            </span>
            <p className="mt-1 font-mono text-2xl font-bold text-[#c4ff00]">
              {referrals.eligible_batches}
            </p>
            <p className="text-xs text-muted-foreground">
              {referrals.eligible_batches > 0
                ? "Elegível — sujeito à validação manual do Adm"
                : `Falta ${neededForNext} ${
                    neededForNext === 1 ? "indicação ativa" : "indicações ativas"
                  } para o próximo par`}
            </p>
          </div>

          <div className="rounded-xl border border-primary/30 bg-primary/8 p-3.5">
            <span className="font-mono text-[11px] uppercase tracking-widest text-primary">
              Como funciona
            </span>
            <p className="mt-1 text-xs leading-relaxed text-foreground/85">
              Quando seu amigo fizer o cadastro pelo convite, basta informar seu
              nome. Se algum indicado sair do curso, a elegibilidade é
              reavaliada manualmente pela coordenação.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
