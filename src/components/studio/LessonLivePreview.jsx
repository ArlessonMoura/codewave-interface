import { useState } from "react";
import PropTypes from "prop-types";
import { Code2, Copy, Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { LessonRenderer } from "@/components/lesson/LessonRenderer";
import { Button } from "@/components/ui/button";
import { sanitizeLessonHtml } from "@/lib/sanitizeHtml";

export function LessonLivePreview({ html, lessonTitle }) {
  const [mode, setMode] = useState("desktop");
  const safeHtml = sanitizeLessonHtml(html);

  async function handleCopyHtml() {
    try {
      await navigator.clipboard.writeText(safeHtml);
      toast.success("HTML_PADRONIZADO_COPIADO");
    } catch {
      toast.error("ERRO_AO_COPIAR_HTML");
    }
  }

  return (
    <section className="flex h-full flex-col border-l border-secondary/25 bg-[#090318]/90">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-secondary/20 px-3.5 py-2.5">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#c4ff00]">
          PRÉVIA_DO_ESTUDANTE
        </span>

        <div className="flex items-center gap-1">
          {[
            { id: "desktop", label: "PC", icon: Monitor },
            { id: "mobile", label: "Celular", icon: Smartphone },
            { id: "html", label: "HTML", icon: Code2 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={mode === item.id ? "default" : "ghost"}
                onClick={() => setMode(item.id)}
                className={
                  mode === item.id
                    ? "ova-btn-cyber h-8 px-2.5 font-mono text-xs"
                    : "h-8 px-2.5 font-mono text-xs text-foreground/80 hover:text-secondary"
                }
              >
                <Icon className="size-3.5" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {mode === "html" ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-muted-foreground">
                HTML sanitizado (.cw-lesson-prose)
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleCopyHtml}
                className="h-8 border-secondary/40 bg-secondary/10 font-mono text-xs text-secondary"
              >
                <Copy className="size-3.5" />
                Copiar HTML
              </Button>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-secondary/25 bg-black/70 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-secondary">
              {safeHtml}
            </pre>
          </div>
        ) : (
          <div
            className={
              mode === "mobile"
                ? "mx-auto max-w-[390px] rounded-2xl border border-secondary/35 bg-[#100626]/90 p-5 shadow-xl"
                : "rounded-xl border border-secondary/20 bg-[#100626]/75 p-6"
            }
          >
            {lessonTitle && (
              <div className="mb-4 border-b border-secondary/20 pb-2 font-mono text-xs uppercase tracking-[0.2em] text-secondary/80">
                VISUALIZAÇÃO REAL // {lessonTitle}
              </div>
            )}
            <LessonRenderer html={safeHtml} previewOnly />
          </div>
        )}
      </div>
    </section>
  );
}

LessonLivePreview.propTypes = {
  html: PropTypes.string.isRequired,
  lessonTitle: PropTypes.string,
};
