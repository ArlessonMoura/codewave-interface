import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Code2,
  HelpCircle,
  MessageSquarePlus,
  Search,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import {
  cohortEngagementService,
  formatShortDisplayName,
} from "@/services/cohortEngagementService";
import { contentService } from "@/services/contentService";

export default function MeetQuestionsPage() {
  const { user, profile, cohort, cohorts, isAdminMaster, isDevPreview } =
    useAuth();
  const availableCohorts = useMemo(
    () =>
      Array.isArray(cohorts) && cohorts.length > 0
        ? cohorts
        : cohort
          ? [cohort]
          : [],
    [cohorts, cohort]
  );
  const [selectedCohortId, setSelectedCohortId] = useState(
    () => cohort?.id ?? null
  );
  const [questions, setQuestions] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("open");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [trackSlug, setTrackSlug] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [details, setDetails] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const cohortId =
    (selectedCohortId &&
      availableCohorts.some((c) => c.id === selectedCohortId) &&
      selectedCohortId) ||
    availableCohorts[0]?.id ||
    null;
  const userId = user?.id ?? null;

  const reload = useCallback(async () => {
    try {
      const list = await cohortEngagementService.loadMeetQuestions({
        cohortId,
        userId,
        isAdmin: isAdminMaster,
        isDevPreview,
      });
      setQuestions(list);
    } catch {
      toast.error("ERRO_AO_CARREGAR_FILA_DE_DÚVIDAS");
    } finally {
      setLoading(false);
    }
  }, [cohortId, userId, isAdminMaster, isDevPreview]);

  useEffect(() => {
    let active = true;
    cohortEngagementService
      .loadMeetQuestions({
        cohortId,
        userId,
        isAdmin: isAdminMaster,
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
          toast.error("ERRO_AO_CARREGAR_FILA_DE_DÚVIDAS");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [cohortId, userId, isAdminMaster, isDevPreview]);

  useEffect(() => {
    let active = true;
    contentService
      .fetchTracks({ includeDrafts: isAdminMaster, isDevPreview })
      .then(({ tracks: list }) => {
        if (active) setTracks(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdminMaster, isDevPreview]);

  const openQuestions = useMemo(
    () => questions.filter((q) => q.status === "open"),
    [questions]
  );
  const answeredQuestions = useMemo(
    () => questions.filter((q) => q.status === "answered"),
    [questions]
  );

  const visibleQuestions = useMemo(() => {
    const base = tab === "answered" ? answeredQuestions : openQuestions;
    const term = search.trim().toLowerCase();
    if (!term) return base;
    return base.filter((q) =>
      `${q.title} ${q.details} ${q.track_slug} ${q.lesson_title} ${q.admin_answer}`
        .toLowerCase()
        .includes(term)
    );
  }, [tab, openQuestions, answeredQuestions, search]);

  const trackNameBySlug = useMemo(
    () => Object.fromEntries(tracks.map((t) => [t.slug, t.name])),
    [tracks]
  );

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await cohortEngagementService.createMeetQuestion({
        isDevPreview,
        userId: user?.id,
        authorDisplayName: formatShortDisplayName(
          profile?.full_name,
          user?.email
        ),
        cohortId: cohortId ?? null,
        trackSlug,
        lessonTitle,
        title,
        details,
        codeSnippet,
      });
      setTitle("");
      setTrackSlug("");
      setLessonTitle("");
      setDetails("");
      setCodeSnippet("");
      setShowForm(false);
      setTab("open");
      toast.success("DÚVIDA_ADICIONADA_À_FILA_DO_MEET");
      await reload();
    } catch {
      toast.error("ERRO_AO_ENVIAR_DÚVIDA");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVote(q) {
    try {
      await cohortEngagementService.toggleQuestionVote({
        isDevPreview,
        questionId: q.id,
        userId: user?.id,
        currentlyVoted: q.hasVoted,
      });
      await reload();
    } catch {
      toast.error("ERRO_AO_REGISTRAR_VOTO");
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
        <CardHeader className="flex flex-col gap-4 px-6 pt-5 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-secondary/85">
              <span className="ova-led size-1.5 text-secondary" />
              <span>MEET.01 // ライブ・キュー</span>
            </div>
            <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
              DÚVIDAS_PARA_O_MEET
            </CardTitle>
            <CardDescription className="text-sm text-foreground/80">
              Travou em algum código entre as aulas? Registre aqui ou vote com{" "}
              <strong className="text-secondary">+1</strong> nas dúvidas da
              turma — as mais votadas entram primeiro na próxima aula ao vivo.
            </CardDescription>
            {availableCohorts.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  TURMA:
                </span>
                {availableCohorts.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCohortId(c.id)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                      cohortId === c.id
                        ? "border-secondary bg-secondary/20 text-secondary"
                        : "border-secondary/25 bg-black/40 text-muted-foreground hover:border-secondary/50"
                    }`}
                  >
                    {c.journey?.name ? `${c.journey.name} (${c.code})` : c.code}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="ova-btn-cyber h-11 px-4 font-mono text-xs font-bold uppercase tracking-[0.16em]"
          >
            <MessageSquarePlus className="size-4" />
            {showForm ? "FECHAR_FORMULÁRIO" : "NOVA_DÚVIDA"}
          </Button>
        </CardHeader>

        <div className="ova-laser-line opacity-75" aria-hidden="true" />

        <CardContent className="space-y-5 p-6">
          {showForm && (
            <form
              onSubmit={handleCreate}
              className="space-y-4 rounded-xl border border-secondary/40 bg-black/45 p-5"
            >
              <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-secondary">
                REGISTRAR_DÚVIDA_OU_ERRO
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5 md:col-span-2">
                  <Label
                    htmlFor="q-title"
                    className="font-mono text-xs uppercase text-secondary"
                  >
                    Resumo da dúvida ou erro *
                  </Label>
                  <Input
                    id="q-title"
                    required
                    placeholder="Ex.: Erro de CORS ao chamar minha API Express pelo React"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="q-track"
                    className="font-mono text-xs uppercase text-secondary"
                  >
                    Trilha relacionada (opcional)
                  </Label>
                  <select
                    id="q-track"
                    value={trackSlug}
                    onChange={(e) => setTrackSlug(e.target.value)}
                    className="ova-input-hud h-11 w-full rounded-lg px-3 text-base text-foreground"
                  >
                    <option value="">Geral / Projeto</option>
                    {tracks.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="q-lesson"
                    className="font-mono text-xs uppercase text-secondary"
                  >
                    Tópico ou PR (opcional)
                  </Label>
                  <Input
                    id="q-lesson"
                    placeholder="Ex.: Middlewares / PR #4"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <Label
                    htmlFor="q-details"
                    className="font-mono text-xs uppercase text-secondary"
                  >
                    O que você já tentou / contexto
                  </Label>
                  <textarea
                    id="q-details"
                    rows={3}
                    placeholder="Explique o comportamento esperado vs. o que aconteceu..."
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="ova-input-hud w-full rounded-lg p-3 text-base text-foreground"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <Label
                    htmlFor="q-code"
                    className="flex items-center gap-1.5 font-mono text-xs uppercase text-secondary"
                  >
                    <Code2 className="size-3.5" />
                    Trecho de código ou log de erro (opcional)
                  </Label>
                  <textarea
                    id="q-code"
                    rows={4}
                    placeholder="Cole aqui o trecho do código ou a mensagem de erro do terminal..."
                    value={codeSnippet}
                    onChange={(e) => setCodeSnippet(e.target.value)}
                    className="ova-input-hud w-full rounded-lg p-3 font-mono text-sm text-foreground"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowForm(false)}
                  className="h-10 font-mono text-xs uppercase"
                >
                  CANCELAR
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="ova-btn-cyber h-10 px-5 font-mono text-xs font-bold uppercase tracking-[0.16em]"
                >
                  {submitting ? "ENVIANDO..." : "COLOCAR_NA_FILA"}
                </Button>
              </div>
            </form>
          )}

          {/* Filtros + Busca */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={tab === "open" ? "default" : "outline"}
                onClick={() => setTab("open")}
                className={
                  tab === "open"
                    ? "ova-btn-cyber h-10 px-4 font-mono text-xs font-bold uppercase"
                    : "h-10 border-secondary/35 bg-black/35 px-4 font-mono text-xs uppercase text-secondary"
                }
              >
                <HelpCircle className="size-3.5" />
                Na fila ({openQuestions.length})
              </Button>
              <Button
                type="button"
                size="sm"
                variant={tab === "answered" ? "default" : "outline"}
                onClick={() => setTab("answered")}
                className={
                  tab === "answered"
                    ? "h-10 border border-[#c4ff00]/65 bg-[#c4ff00]/18 px-4 font-mono text-xs font-bold uppercase text-[#c4ff00]"
                    : "h-10 border-secondary/35 bg-black/35 px-4 font-mono text-xs uppercase text-muted-foreground"
                }
              >
                <CheckCircle2 className="size-3.5" />
                Resolvidas / FAQ ({answeredQuestions.length})
              </Button>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-secondary/75" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar dúvidas ou FAQ..."
                className="ova-input-hud h-10 pl-9"
              />
            </div>
          </div>

          {/* Lista de dúvidas */}
          {loading ? (
            <p className="py-10 text-center font-mono text-xs uppercase tracking-[0.2em] text-secondary">
              CARREGANDO_FILA...
            </p>
          ) : visibleQuestions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-secondary/30 bg-black/25 p-8 text-center text-sm text-muted-foreground">
              {tab === "open"
                ? "Nenhuma dúvida na fila para a próxima aula. Clique em NOVA_DÚVIDA se travar em algum código!"
                : "Nenhuma dúvida resolvida encontrada com esse filtro."}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleQuestions.map((q) => {
                const isMine = q.author_id === user?.id;
                return (
                  <article
                    key={q.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      q.status === "answered"
                        ? "border-[#c4ff00]/35 bg-black/40"
                        : "border-secondary/30 bg-black/40"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className={
                              q.status === "answered"
                                ? "border-[#c4ff00]/55 bg-[#c4ff00]/12 font-mono text-xs text-[#c4ff00]"
                                : "border-secondary/50 bg-secondary/12 font-mono text-xs text-secondary"
                            }
                          >
                            {q.status === "answered"
                              ? "Resolvida"
                              : "Na fila do Meet"}
                          </Badge>
                          {q.track_slug && (
                            <Badge
                              variant="outline"
                              className="border-primary/45 bg-primary/10 font-mono text-xs text-primary"
                            >
                              {trackNameBySlug[q.track_slug] || q.track_slug}
                            </Badge>
                          )}
                          {q.lesson_title && (
                            <span className="font-mono text-xs text-muted-foreground">
                              {q.lesson_title}
                            </span>
                          )}
                          <span className="font-mono text-xs text-muted-foreground">
                            • por {q.author_display_name}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-foreground">
                          {q.title}
                        </h3>

                        {q.details && (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
                            {q.details}
                          </p>
                        )}

                        {q.code_snippet && (
                          <pre className="overflow-x-auto rounded-lg border border-secondary/25 bg-[#060212] p-3 font-mono text-xs leading-relaxed text-cyan-100">
                            <code>{q.code_snippet}</code>
                          </pre>
                        )}

                        {q.status === "answered" && q.admin_answer && (
                          <div className="rounded-lg border border-[#c4ff00]/40 bg-[#c4ff00]/8 p-3 text-sm text-foreground">
                            <span className="mb-1 block font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#c4ff00]">
                              RESPOSTA_DO_PROFESSOR
                            </span>
                            <p className="whitespace-pre-wrap leading-relaxed">
                              {q.admin_answer}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          aria-pressed={q.hasVoted}
                          onClick={() => handleVote(q)}
                          className={`h-10 gap-1.5 px-3 font-mono text-xs font-bold ${
                            q.hasVoted
                              ? "border-secondary bg-secondary/20 text-secondary shadow-[0_0_12px_rgba(0,245,255,0.25)]"
                              : "border-secondary/35 bg-black/45 text-foreground/85 hover:border-secondary hover:text-secondary"
                          }`}
                        >
                          <ThumbsUp className="size-3.5" />
                          <span>+1 ({q.voteCount})</span>
                        </Button>

                        {(isMine || isAdminMaster) && q.status === "open" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label="Remover dúvida"
                            onClick={() => handleDelete(q)}
                            className="h-9 px-2 text-xs text-red-300 hover:bg-destructive/15"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
