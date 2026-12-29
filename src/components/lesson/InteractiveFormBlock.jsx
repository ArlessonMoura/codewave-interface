import { useState } from "react";
import PropTypes from "prop-types";
import { CheckCircle2, ClipboardCheck, FolderGit2, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const FORM_RESPONSE_STORAGE = "codewave_form_responses_v1";

function saveLocalResponse(key, value) {
  try {
    const raw = window.localStorage.getItem(FORM_RESPONSE_STORAGE);
    const current = raw ? JSON.parse(raw) : {};
    current[key] = { ...value, updatedAt: new Date().toISOString() };
    window.localStorage.setItem(FORM_RESPONSE_STORAGE, JSON.stringify(current));
  } catch {
    // ignora indisponibilidade de localStorage
  }
}

export function InteractiveFormBlock({
  formId,
  formType,
  payload,
  trackSlug,
  moduleId,
  lessonId,
  previewOnly = false,
}) {
  const { user, isDevPreview } = useAuth();

  // Quiz
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Checklist
  const [checkedItems, setCheckedItems] = useState([]);

  // Entrega de projeto
  const [repoUrl, setRepoUrl] = useState("");
  const [deployUrl, setDeployUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function persistResponse(answersJson, score = null) {
    if (previewOnly) {
      toast.info("PRÉVIA_DO_STUDIO: interações reais são salvas pelo estudante");
      return;
    }

    saveLocalResponse(formId, { answersJson, score });

    if (
      !isDevPreview &&
      isSupabaseConfigured &&
      supabase &&
      user?.id &&
      lessonId
    ) {
      try {
        await supabase.from("lesson_form_responses").upsert(
          {
            user_id: user.id,
            lesson_id: lessonId,
            block_id: formId,
            form_type: formType,
            answers_json: answersJson,
            score,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,lesson_id,block_id" }
        );
      } catch {
        // mantém resposta local mesmo se offline
      }
    }
  }

  if (formType === "quiz") {
    const options = Array.isArray(payload?.options) ? payload.options : [];
    const correctIndex = Number(payload?.correctIndex ?? 0);
    const isCorrect = selectedOption === correctIndex;

    async function handleQuizSubmit(e) {
      e.preventDefault();
      if (selectedOption === null) {
        toast.info("SELECIONE_UMA_ALTERNATIVA");
        return;
      }
      setQuizSubmitted(true);
      await persistResponse({ selectedOption }, isCorrect ? 100 : 0);
      toast[isCorrect ? "success" : "warning"](
        isCorrect
          ? "RESPOSTA_CORRETA!"
          : "QUASE_LÁ — REVISE_O_CONCEITO_E_TENTE_NOVAMENTE"
      );
    }

    return (
      <form
        onSubmit={handleQuizSubmit}
        className="my-5 space-y-4 rounded-xl border border-secondary/45 bg-secondary/8 p-5"
      >
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-secondary">
          <HelpCircle className="size-4" />
          QUIZ DE FIXAÇÃO
        </div>
        <p className="text-base font-semibold text-foreground">
          {payload?.question || "Pergunta de fixação"}
        </p>

        <div className="space-y-2">
          {options.map((opt, idx) => (
            <label
              key={`${formId}-opt-${idx}`}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-all ${
                selectedOption === idx
                  ? "border-secondary bg-secondary/18 text-foreground"
                  : "border-secondary/25 bg-black/35 text-foreground/90 hover:border-secondary/55"
              }`}
            >
              <input
                type="radio"
                name={formId}
                checked={selectedOption === idx}
                onChange={() => {
                  setSelectedOption(idx);
                  setQuizSubmitted(false);
                }}
                className="size-4 accent-[#00f5ff]"
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="submit"
            className="ova-btn-cyber min-h-11 px-5 font-mono text-xs font-bold uppercase tracking-[0.16em]"
          >
            CONFERIR_RESPOSTA
          </Button>
          {quizSubmitted && (
            <span
              className={`font-mono text-sm font-bold ${
                isCorrect ? "text-[#c4ff00]" : "text-amber-300"
              }`}
            >
              {isCorrect ? "✔ Acertou!" : "✕ Tente outra alternativa"}
            </span>
          )}
        </div>
      </form>
    );
  }

  if (formType === "checklist") {
    const items = Array.isArray(payload?.items) ? payload.items : [];

    function toggleCheck(idx) {
      const next = checkedItems.includes(idx)
        ? checkedItems.filter((i) => i !== idx)
        : [...checkedItems, idx];
      setCheckedItems(next);
      persistResponse({ checkedItems: next });
    }

    return (
      <div className="my-5 space-y-3.5 rounded-xl border border-[#c4ff00]/45 bg-[#c4ff00]/6 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#c4ff00]">
            <ClipboardCheck className="size-4" />
            CHECKLIST PRÁTICO
          </span>
          <span className="font-mono text-xs text-[#c4ff00]">
            {checkedItems.length}/{items.length}
          </span>
        </div>
        <p className="text-base font-semibold text-foreground">
          {payload?.title || "Etapas práticas desta aula"}
        </p>

        <div className="space-y-2">
          {items.map((item, idx) => {
            const done = checkedItems.includes(idx);
            return (
              <label
                key={`${formId}-chk-${idx}`}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-all ${
                  done
                    ? "border-[#c4ff00]/60 bg-[#c4ff00]/14 text-[#c4ff00]"
                    : "border-secondary/25 bg-black/35 text-foreground/90"
                }`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggleCheck(idx)}
                  className="size-4 accent-[#c4ff00]"
                />
                <span className={done ? "line-through opacity-85" : ""}>
                  {item}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  // Preset 3: Entrega de Projeto Prático (salva em project_submissions)
  async function handleProjectSubmit(e) {
    e.preventDefault();
    if (!repoUrl.trim().startsWith("http")) {
      toast.error("INFORME_UMA_URL_VÁLIDA_DO_REPOSITÓRIO");
      return;
    }
    if (previewOnly) {
      toast.info("PRÉVIA_DO_STUDIO: envio real disponível para o estudante");
      return;
    }

    setSubmitting(true);
    try {
      await persistResponse({ repoUrl: repoUrl.trim(), deployUrl: deployUrl.trim() });

      if (!isDevPreview && isSupabaseConfigured && supabase && user?.id) {
        await supabase.from("project_submissions").insert({
          user_id: user.id,
          track_slug: trackSlug || "trilha",
          module_id: moduleId || formId,
          repo_url: repoUrl.trim(),
          deploy_url: deployUrl.trim() || null,
          status: "submitted",
        });
      }

      setSubmitted(true);
      toast.success("PROJETO_ENVIADO_PARA_REVISÃO");
    } catch {
      toast.error("ERRO_AO_ENVIAR_PROJETO");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleProjectSubmit}
      className="my-5 space-y-4 rounded-xl border border-primary/50 bg-primary/10 p-5"
    >
      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-primary">
        <FolderGit2 className="size-4" />
        ENTREGA DE PROJETO PRÁTICO
      </div>
      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">
          {payload?.title || "Envie seu projeto prático"}
        </p>
        {payload?.description && (
          <p className="text-sm text-foreground/85">{payload.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label className="font-mono text-xs uppercase text-secondary">
            Link do repositório (GitHub) *
          </Label>
          <Input
            type="url"
            required
            placeholder="https://github.com/usuario/projeto"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            className="ova-input-hud h-11 text-sm"
          />
        </div>
        <div className="grid gap-1.5">
          <Label className="font-mono text-xs uppercase text-secondary">
            Link publicado / deploy (opcional)
          </Label>
          <Input
            type="url"
            placeholder="https://meu-projeto.netlify.app"
            value={deployUrl}
            onChange={(e) => setDeployUrl(e.target.value)}
            className="ova-input-hud h-11 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={submitting}
          className="ova-btn-cyber min-h-11 px-5 font-mono text-xs font-bold uppercase tracking-[0.16em]"
        >
          {submitting ? "ENVIANDO..." : "ENVIAR_PROJETO"}
        </Button>
        {submitted && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#c4ff00]">
            <CheckCircle2 className="size-4" />
            Entrega registrada com sucesso!
          </span>
        )}
      </div>
    </form>
  );
}

InteractiveFormBlock.propTypes = {
  formId: PropTypes.string.isRequired,
  formType: PropTypes.oneOf(["quiz", "checklist", "project"]).isRequired,
  payload: PropTypes.object,
  trackSlug: PropTypes.string,
  moduleId: PropTypes.string,
  lessonId: PropTypes.string,
  previewOnly: PropTypes.bool,
};
