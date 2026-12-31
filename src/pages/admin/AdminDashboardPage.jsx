import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  GraduationCap,
  Percent,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
import {
  adminService,
  buildDashboardMetrics,
  formatCurrencyBrl,
} from "@/services/adminService";

export default function AdminDashboardPage() {
  const { isDevPreview } = useAuth();
  const [snapshot, setSnapshot] = useState(null);
  const [selectedCohortId, setSelectedCohortId] = useState("all");

  useEffect(() => {
    let active = true;
    adminService.loadSnapshot({ isDevPreview }).then((data) => {
      if (active) setSnapshot(data);
    });
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  if (!snapshot) {
    return (
      <div className="flex min-h-60 items-center justify-center font-mono text-sm uppercase tracking-[0.2em] text-secondary">
        CARREGANDO_TELEMETRIA_BI...
      </div>
    );
  }

  const filteredStudents =
    selectedCohortId === "all"
      ? snapshot.students
      : snapshot.students.filter((s) => s.cohort_id === selectedCohortId);

  const metrics = buildDashboardMetrics({
    students: filteredStudents,
    cohorts: snapshot.cohorts,
  });

  const kpis = [
    {
      label: "ALUNOS_CADASTRADOS",
      value: String(metrics.totalStudents).padStart(2, "0"),
      sub: `${metrics.activeCount} ativos • ${metrics.graceCount} em atraso • ${metrics.blockedCount} bloqueados • ${metrics.alumniCount} concluintes`,
      icon: Users,
      tone: "text-secondary",
    },
    {
      label: "TURMAS",
      value: `${String(metrics.activeCohortsCount).padStart(2, "0")} / ${String(
        metrics.totalCohorts
      ).padStart(2, "0")}`,
      sub: "Turmas em andamento / total cadastrado",
      icon: GraduationCap,
      tone: "text-primary",
    },
    {
      label: "RECEITA_MENSAL",
      value: formatCurrencyBrl(metrics.realizedMrrCents),
      sub: `Previsão mensal: ${formatCurrencyBrl(metrics.expectedMrrCents)}`,
      icon: Banknote,
      tone: "text-[#c4ff00]",
    },
    {
      label: "DESCONTOS_MANUAIS",
      value: formatCurrencyBrl(metrics.totalDiscountCents),
      sub: `${metrics.studentsWithDiscount} com desconto • ${metrics.studentsWithoutDiscount} sem desconto`,
      icon: Percent,
      tone: "text-amber-300",
    },
    {
      label: "INADIMPLÊNCIA_ATUAL",
      value: formatCurrencyBrl(metrics.overdueAmountCents),
      sub: `${metrics.graceCount + metrics.blockedCount} aluno(s) com pendência`,
      icon: AlertTriangle,
      tone: "text-destructive",
    },
    {
      label: "INTERESSADOS_MÓDULO_EXTRA",
      value: String(metrics.specialFunnel.length).padStart(2, "0"),
      sub: "Concluintes ou com 80%+ do curso principal",
      icon: Sparkles,
      tone: "text-amber-300",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho HUD unificado e filtro por turma */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
              <span className="ova-led size-1.5 text-secondary" />
              <span>BI.01 // ダッシュボード // PAINEL_EXECUTIVO</span>
            </div>
            <h1 className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
              VISÃO_EXECUTIVA
            </h1>
            <CardDescription className="text-sm text-foreground/80">
              Indicadores de alunos, turmas, receita, descontos manuais e
              pendências da escola Code Wave.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="bi-cohort-filter"
              className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
            >
              Turma:
            </label>
            <select
              id="bi-cohort-filter"
              value={selectedCohortId}
              onChange={(e) => setSelectedCohortId(e.target.value)}
              className="ova-input-hud h-10 rounded-lg px-3 text-base text-foreground"
            >
              <option value="all">Todas as turmas</option>
              {snapshot.cohorts
                .filter((c) => !c.deleted_at)
                .map((cohort) => (
                  <option key={cohort.id} value={cohort.id}>
                    {cohort.code} — {cohort.name}
                  </option>
                ))}
            </select>
          </div>
        </CardHeader>
      </Card>

      {/* Grid de KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card
              key={kpi.label}
              className="ova-glass-panel ova-hud-frame overflow-hidden rounded-xl p-0"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5 pt-5 pb-2">
                <CardDescription className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-foreground/80">
                  {kpi.label}
                </CardDescription>
                <Icon className={`size-5 ${kpi.tone}`} />
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className={`font-mono text-3xl font-bold ${kpi.tone}`}>
                  {kpi.value}
                </div>
                <p className="mt-1.5 text-sm text-foreground/80">{kpi.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Gráficos BI (Recharts) + Central de Pendências */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Gráfico de Faturamento por Turma */}
        <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0 xl:col-span-7">
          <div className="ova-hazard-strip" aria-hidden="true" />
          <CardHeader className="px-6 pt-5 pb-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-secondary">
              <TrendingUp className="size-4" />
              RECEITA_PREVISTA_VS_RECEBIDA (R$)
            </div>
            <CardTitle className="font-mono text-2xl tracking-wider">
              RENDIMENTO_POR_TURMA
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72 px-4 pb-5">
            {metrics.cohortPerformance.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-secondary/30 bg-black/25 p-6 text-center font-mono text-sm text-muted-foreground">
                NENHUMA_TURMA_CADASTRADA_AINDA — CRIE A PRIMEIRA EM TURMAS
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.cohortPerformance}>
                  <CartesianGrid
                    stroke="rgba(0,245,255,0.12)"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="code"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0e0624",
                      border: "1px solid rgba(0,245,255,0.45)",
                      borderRadius: "0.65rem",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="expectedMrrBrl"
                    name="Previsto (R$)"
                    fill="#00f5ff"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="realizedMrrBrl"
                    name="Realizado (R$)"
                    fill="#c4ff00"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Central de Pendências Acionáveis */}
        <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0 xl:col-span-5">
          <div className="ova-hazard-strip" aria-hidden="true" />
          <CardHeader className="flex flex-row items-center justify-between px-6 pt-5 pb-3">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-amber-300">
                FILA_DE_ATENÇÃO // PRIORIDADES
              </div>
              <CardTitle className="font-mono text-2xl tracking-wider">
                CENTRAL_DE_PENDÊNCIAS
              </CardTitle>
            </div>
            <Badge
              variant="outline"
              className="border-amber-400/50 bg-amber-500/12 font-mono text-xs text-amber-300"
            >
              {metrics.actionQueue.length}
            </Badge>
          </CardHeader>

          <CardContent className="max-h-72 space-y-2.5 overflow-y-auto px-6 pb-5">
            {metrics.actionQueue.length === 0 ? (
              <p className="rounded-xl border border-dashed border-secondary/30 bg-black/25 p-4 text-center font-mono text-xs text-muted-foreground">
                NENHUMA_PENDÊNCIA_CRÍTICA_NO_MOMENTO
              </p>
            ) : (
              metrics.actionQueue.map((item) => {
                const badgeClass =
                  item.severity === "high"
                    ? "border-destructive/60 bg-destructive/15 text-destructive"
                    : item.severity === "success"
                      ? "border-[#c4ff00]/60 bg-[#c4ff00]/12 text-[#c4ff00]"
                      : "border-amber-400/60 bg-amber-500/12 text-amber-300";

                return (
                  <Link
                    key={item.id}
                    to={`/admin/alunos?aluno=${item.studentId}`}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-secondary/25 bg-black/30 p-3.5 transition-all hover:border-secondary/65 hover:bg-secondary/10"
                  >
                    <div className="space-y-1.5">
                      <Badge
                        variant="outline"
                        className={`font-mono text-xs uppercase tracking-[0.12em] ${badgeClass}`}
                      >
                        {item.category}
                      </Badge>
                      <p className="text-base font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="text-sm text-foreground/80">
                        {item.detail}
                      </p>
                    </div>
                    <ArrowUpRight className="mt-1 size-4 shrink-0 text-secondary/75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-secondary" />
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Desempenho por Turma + Risco de Evasão */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
          <CardHeader className="px-6 pt-5 pb-3">
            <CardTitle className="font-mono text-lg tracking-wider text-secondary">
              DESEMPENHO_POR_TURMA
            </CardTitle>
            <CardDescription className="text-xs">
              Progresso médio de conclusão e ocupação (20–30 alunos)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-5">
            {metrics.cohortPerformance.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma turma ativa cadastrada ainda.
              </p>
            ) : (
              metrics.cohortPerformance.map((cohort) => (
                <div key={cohort.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-foreground">
                      {cohort.code} — {cohort.name}
                    </span>
                    <span className="font-mono text-secondary">
                      {cohort.studentsCount}/{cohort.maxStudents} alunos •{" "}
                      <strong className="text-[#c4ff00]">
                        {cohort.avgProgress}%
                      </strong>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full border border-secondary/25 bg-black/45">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-[#c4ff00]"
                      style={{ width: `${cohort.avgProgress}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
          <CardHeader className="flex flex-row items-center justify-between px-6 pt-5 pb-3">
            <div>
              <CardTitle className="font-mono text-lg tracking-wider text-amber-300">
                RISCO_DE_EVASÃO (&gt; 14 DIAS INATIVO)
              </CardTitle>
              <CardDescription className="text-xs">
                Estudantes sem atividade recente para contato preventivo
              </CardDescription>
            </div>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-secondary/40 bg-secondary/10 font-mono text-[11px] uppercase tracking-[0.16em] text-secondary"
            >
              <Link to="/admin/alunos">VER_TODOS</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5 px-6 pb-5">
            {metrics.atRiskStudents.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Nenhum estudante em risco de evasão neste filtro.
              </p>
            ) : (
              metrics.atRiskStudents.map((stu) => (
                <div
                  key={stu.id}
                  className="flex items-center justify-between rounded-lg border border-amber-400/30 bg-amber-500/6 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {stu.full_name}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {stu.cohort_name} • Progresso {stu.progress_pct}%
                    </p>
                  </div>
                  <Link
                    to={`/admin/alunos?aluno=${stu.id}`}
                    className="font-mono text-[11px] text-amber-300 underline-offset-4 hover:underline"
                  >
                    {stu.days_since_activity}d sem acesso →
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
