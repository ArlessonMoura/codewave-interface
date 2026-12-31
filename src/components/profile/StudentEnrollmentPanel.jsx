import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  CalendarClock,
  Gift,
  GraduationCap,
  MessageCircle,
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
  const { profile, enrollment, cohort, accessState, isDevPreview } = useAuth();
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

  const activeReferred = referrals.active_referred;
  const remainderToNextBatch = activeReferred % COURSE_META.referralBatchSize;
  const neededForNext =
    remainderToNextBatch === 0
      ? COURSE_META.referralBatchSize
      : COURSE_META.referralBatchSize - remainderToNextBatch;
  const appliedDiscountCents = Number(enrollment?.applied_discount_cents ?? 0);

  const studentFirstName =
    profile.full_name?.trim().split(/\s+/)[0] || "um aluno";
  const referralShareText = encodeURIComponent(
    `Fala! Estou fazendo o Bootcamp Full Stack (Trilha Neon — CodeWave) com aulas ao vivo e projetos práticos no GitHub. Se tiver interesse, dá uma olhada em ${COURSE_META.sourceUrl} e diga que foi indicação de ${profile.full_name || studentFirstName}!`
  );
  const whatsappReferralUrl = `https://wa.me/?text=${referralShareText}`;

  return (
    <div className="space-y-5">
      {/* Card 1: Dados do Estudante + Matrícula & Acesso */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-2 px-6 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-secondary/85">
              CAD.01 // MINHA_MATRÍCULA & ACESSO
            </div>
            <CardTitle className="font-mono text-2xl tracking-wider text-foreground">
              {profile.full_name || "Estudante"}
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {profile.phone || "Telefone não informado"}{" "}
              {profile.has_whatsapp ? "• WhatsApp ativo" : ""}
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

        <CardContent className="grid grid-cols-1 gap-4 border-t border-secondary/20 px-6 py-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1 rounded-xl border border-secondary/20 bg-black/35 p-3">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <GraduationCap className="size-3.5 text-secondary" />
              Turma Atual
            </span>
            <p className="font-mono text-sm font-bold text-foreground">
              {cohort ? `${cohort.code} — ${cohort.name}` : "A definir"}
            </p>
            {cohort?.class_schedule?.length > 0 && (
              <p className="text-xs text-secondary/90">
                {formatScheduleSummary(cohort.class_schedule)}
              </p>
            )}
          </div>

          <div className="space-y-1 rounded-xl border border-secondary/20 bg-black/35 p-3">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <ShieldCheck className="size-3.5 text-[#c4ff00]" />
              Situação do Acesso
            </span>
            <p className="font-mono text-sm font-bold text-[#c4ff00]">
              {getAccessStatusLabel(accessState?.status)}
            </p>
            <p className="text-xs text-muted-foreground">
              Próximo vencimento:{" "}
              <strong className="text-foreground">
                {formatDateBr(enrollment?.next_due_date)}
              </strong>
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-secondary/20 bg-black/35 p-3">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <Gift className="size-3.5 text-primary" />
              Desconto Aplicado
            </span>
            <p className="font-mono text-sm font-bold text-primary">
              {appliedDiscountCents > 0
                ? `- ${formatCentsBrl(appliedDiscountCents)} / mês`
                : "Sem desconto ativo"}
            </p>
            <p className="text-xs text-muted-foreground">
              Avaliado e aplicado manualmente pela coordenação.
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-secondary/20 bg-black/35 p-3">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <CalendarClock className="size-3.5 text-secondary" />
              Acesso Pós-Conclusão (+1 ano)
            </span>
            <p className="font-mono text-sm font-bold text-foreground">
              {enrollment?.completed_main_bootcamp &&
              enrollment?.platform_access_until
                ? `Até ${formatDateBr(enrollment.platform_access_until)}`
                : "+1 ano após concluir o curso"}
            </p>
            <p className="text-xs text-muted-foreground">
              Tolerância máxima de atraso: 10 dias.
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-secondary/20 bg-black/35 p-3 sm:col-span-2">
            <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <Sparkles className="size-3.5 text-amber-300" />
              Módulo Especial (Extra)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={
                  accessState?.canAccessExtra
                    ? "border-[#c4ff00]/60 bg-[#c4ff00]/14 font-mono text-xs text-[#c4ff00]"
                    : "border-amber-400/50 bg-amber-500/12 font-mono text-xs text-amber-300"
                }
              >
                {accessState?.canAccessExtra
                  ? "HABILITADO"
                  : accessState?.canRequestExtra
                    ? "ELEGÍVEL PARA AQUISIÇÃO"
                    : "VITRINE (LIBERA APÓS 100% DO PRINCIPAL)"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Electron.js, React Native e AWS — aquisição opcional após concluir
              o bootcamp principal.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Programa de Indicações (100% transparente, desconto manual BR-022) */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
              IND.01 // PROGRAMA_DE_INDICAÇÃO
            </div>
            <CardTitle className="font-mono text-2xl tracking-wider text-foreground">
              MINHAS_INDICAÇÕES
            </CardTitle>
            <CardDescription className="text-xs text-foreground/80">
              A cada <strong>2 amigos com matrícula ativa</strong> indicados por
              você, você fica elegível a análise manual de desconto pela
              coordenação.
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
              reavaliada pela coordenação.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
