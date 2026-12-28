import { Code2, Layers, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminStudioPlaceholder() {
  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />
      <CardHeader className="space-y-2 p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-secondary">
            <Code2 className="size-4" />
            STUDIO // IDE ESTILO VSCODE (FASE 09)
          </span>
          <Badge
            variant="outline"
            className="border-primary/50 bg-primary/12 font-mono text-xs uppercase tracking-[0.18em] text-primary"
          >
            PRÓXIMA FASE
          </Badge>
        </div>
        <CardTitle className="ova-chromatic-title font-mono text-3xl font-bold tracking-[0.12em]">
          CONTENT_STUDIO_VSCODE
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          O Studio de Conteúdo em 3 painéis (Explorer Bloco → Tecnologia →
          Módulo → Aula + Editor Rich-Text Tiptap com presets + Live Preview
          .cw-lesson-prose) será implementado na Fase 09 (`TASK-029` a
          `TASK-032`).
        </CardDescription>
      </CardHeader>
      <div className="ova-laser-line opacity-75" aria-hidden="true" />
      <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
        {[
          {
            title: "Painel 1 // Explorer",
            desc: "CRUD completo e reordenação de blocos, tecnologias, módulos e aulas (draft/published).",
            icon: Layers,
          },
          {
            title: "Painel 2 // Editor Intuitivo",
            desc: "Títulos, negrito, sublinhado, listas, links, botões CTA, imagens Storage, iframes whitelisted, código e forms.",
            icon: Code2,
          },
          {
            title: "Painel 3 // Live Preview",
            desc: "Visualização em tempo real Desktop/Mobile usando .cw-lesson-prose + publicação atômica.",
            icon: Sparkles,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-xl border border-secondary/25 bg-black/30 p-4"
            >
              <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-secondary">
                <Icon className="size-4" />
                {item.title}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {item.desc}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
