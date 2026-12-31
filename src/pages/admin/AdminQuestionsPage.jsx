import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ThumbsUp,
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
import { useAuth } from "@/context/AuthContext";
import { adminService } from "@/services/adminService";
import { cohortEngagementService } from "@/services/cohortEngagementService";

export default function AdminQuestionsPage() {
  const { user, isDevPreview } = useAuth();
  const [cohorts, setCohorts] = useState([]);
  const [cohortFilter, setCohortFilter] = useState("");
  const [tab, setTab] = useState("open");
  const [questions, setQuestions] = useState([]);
  const [draftAnswers, setDraftAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  const userId = user?.id ?? null;

  const reload = useCallback(async () => {
    try {
      const list = await cohortEngagementService.loadMeetQuestions({
        cohortId: cohortFilter || null,
        userId,
        isAdmin: true,
        isDevPreview,
      });
      setQuestions(list);
    } catch {
      toast.error("ERRO_AO_CARREGAR_DÚVIDAS");
    } finally {
      setLoading(false);
    }
  }, [cohortFilter, userId, isDevPreview]);

  useEffect(() => {
    let active = true;
    cohortEngagementService
      .loadMeetQuestions({
        cohortId: cohortFilter || null,
        userId,
        isAdmin: true,
        isDevPreview,
      })
      .then((list) => {
        if (active) {
          setQuestions(list);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          toast.error("ERRO_AO_CARREGAR_DÚVIDAS");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [cohortFilter, userId, isDevPreview]);

  useEffect(() => {
    let active = true;
    adminService
      .loadCohorts({ isDevPreview })
      .then((list) => {
        if (active) setCohorts(list.filter((c) => !c.deleted_at));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  const cohortMap = useMemo(
    () => Object.fromEntries(cohorts.map((c) => [c.id, c.code])),
    [cohorts]
  );

  const openQuestions = useMemo(
    () => questions.filter((q) => q.status === "open"),
    [questions]
  );
  const answeredQuestions = useMemo(
    () => questions.filter((q) => q.status === "answered"),
    [questions]
  );
  const visible = tab === "answered" ? answeredQuestions : openQuestions;

  async function handleAnswer(q) {
    try {
      await cohortEngagementService.answerMeetQuestion({
        isDevPreview,
        questionId: q.id,
        adminId: user?.id,
        answer: draftAnswers[q.id] ?? q.admin_answer ?? "",
      });
      toast.success("DÚVIDA_MARCADA_COMO_RESOLVIDA");
      await reload();
    } catch {
      toast.error("ERRO_AO_SALVAR_RESPOSTA");
    }
  }

  async function handleReopen(q) {
    try {
      await cohortEngagementService.reopenMeetQuestion({
        isDevPreview,
        questionId: q.id,
      });
      toast.success("DÚVIDA_REABERTA_NA_FILA");
      await reload();
    } catch {
      toast.error("ERRO_AO_REABRIR_DÚVIDA");
    }
  }

  async function handleDelete(q) {
    try {
      await cohortEngagementService.deleteMeetQuestion({
        isDevPreview,
        questionId: q.id,
      });
      toast.success("DÚVIDA_REMOVIDA");
      await reload();
    } catch {
      toast.error("ERRO_AO_REMOVER_DÚVIDA");
    }
  }

  return (
    <div className="space-y-5">
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
              <span className="ova-led size-1.5 text-secondary" />
              <span>ADM.06 // ライブ質問 // PAUTA_AULA_AO_VIVO</span>
            </div>
            <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
              FILA_DE_DÚVIDAS_DO_MEET
            </CardTitle>
            <CardDescription className="text-sm text-foreground/80">
              Ordenadas pelos votos dos alunos (+1) para você começar a aula ao
              vivo atacando exatamente onde a turma travou.
            </CardDescription>
          </div>

          <select
            aria-label="Filtrar por turma"
            value={cohortFilter}
            onChange={(e) => setCohortFilter(e.target.value)}
            className="ova-input-hud h-11 rounded-lg px-3 text-base text-foreground sm:w-64"
          >
            <option value="">Todas as turmas</option>
            {cohorts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </CardHeader>

        <div className="ova-laser-line opacity-75" aria-hidden="true" />

        <CardContent className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={tab === "open" ? "default" : "outline"}
              onClick={() => setTab("open")}
              className={
                tab === "open"
                  ? "ova-btn-cyber h-10 px-4 font-mono text-xs font-bold uppercase"
                  : "h-10 border-secondary/35 bg-black/35 px-4 font-mono text-xs uppercase text-secondary"
              }
            >
              <HelpCircle className="size-4" />
              Pendentes para o Meet ({openQuestions.length})
            </Button>
            <Button
              type="button"
              variant={tab === "answered" ? "default" : "outline"}
              onClick={() => setTab("answered")}
              className={
                tab === "answered"
                  ? "h-10 border border-[#c4ff00]/65 bg-[#c4ff00]/18 px-4 font-mono text-xs font-bold uppercase text-[#c4ff00]"
                  : "h-10 border-secondary/35 bg-black/35 px-4 font-mono text-xs uppercase text-muted-foreground"
              }
            >
              <CheckCircle2 className="size-4" />
              Resolvidas / FAQ ({answeredQuestions.length})
            </Button>
          </div>

          {loading ? (
            <p className="py-10 text-center font-mono text-xs uppercase tracking-[0.2em] text-secondary">
              CARREGANDO_PAUTA...
            </p>
          ) : visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-secondary/30 bg-black/25 p-8 text-center text-sm text-muted-foreground">
              {tab === "open"
                ? "Nenhuma dúvida pendente na fila no momento."
                : "Nenhuma dúvida marcada como resolvida ainda."}
            </div>
          ) : (
            <div className="space-y-4">
              {visible.map((q) => (
                <div
                  key={q.id}
                  className="space-y-3 rounded-xl border border-secondary/30 bg-black/40 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-secondary/50 bg-secondary/12 font-mono text-xs text-secondary"
                      >
                        <ThumbsUp className="mr-1 size-3" />
                        {q.voteCount} {q.voteCount === 1 ? "voto" : "votos"}
                      </Badge>
                      {q.cohort_id && cohortMap[q.cohort_id] && (
                        <Badge
                          variant="outline"
                          className="border-amber-400/45 bg-amber-500/12 font-mono text-xs text-amber-300"
                        >
                          {cohortMap[q.cohort_id]}
                        </Badge>
                      )}
                      {q.track_slug && (
                        <Badge
                          variant="outline"
                          className="border-primary/45 bg-primary/10 font-mono text-xs text-primary"
                        >
                          {q.track_slug}
                        </Badge>
                      )}
                      <span className="font-mono text-xs text-muted-foreground">
                        por {q.author_display_name}
                      </span>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label="Remover dúvida"
                      onClick={() => handleDelete(q)}
                      className="h-9 text-red-300 hover:bg-destructive/15"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      {q.title}
                    </h3>
                    {q.details && (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-foreground/85">
                        {q.details}
                      </p>
                    )}
                  </div>

                  {q.code_snippet && (
                    <pre className="overflow-x-auto rounded-lg border border-secondary/25 bg-[#060212] p-3 font-mono text-xs leading-relaxed text-cyan-100">
                      <code>{q.code_snippet}</code>
                    </pre>
                  )}

                  {q.status === "open" ? (
                    <div className="space-y-2 border-t border-secondary/20 pt-3">
                      <textarea
                        rows={2}
                        placeholder="Resumo da solução para virar FAQ da turma (opcional — se deixar vazio, marca como resolvida ao vivo no Meet)..."
                        value={draftAnswers[q.id] ?? ""}
                        onChange={(e) =>
                          setDraftAnswers((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        className="ova-input-hud w-full rounded-lg p-3 text-base text-foreground"
                      />
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          onClick={() => handleAnswer(q)}
                          className="ova-btn-cyber h-10 px-4 font-mono text-xs font-bold uppercase tracking-[0.14em]"
                        >
                          <CheckCircle2 className="size-4" />
                          MARCAR_RESOLVIDA
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 rounded-lg border border-[#c4ff00]/35 bg-[#c4ff00]/8 p-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-foreground">
                        <strong className="font-mono text-xs uppercase text-[#c4ff00]">
                          Resposta:{" "}
                        </strong>
                        {q.admin_answer}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleReopen(q)}
                        className="h-9 shrink-0 border-secondary/35 font-mono text-xs uppercase text-secondary"
                      >
                        <RotateCcw className="size-3.5" />
                        REABRIR
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
