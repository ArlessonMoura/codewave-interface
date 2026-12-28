import PropTypes from "prop-types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function TechCatalog({ technologies, activeCategoryLabel }) {
  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      {/* Faixa de acento estilo HUD de OVA dos anos 80/90 */}
      <div className="ova-hazard-strip" aria-hidden="true" />

      <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
            <span className="ova-led size-1.5 text-secondary" />
            <span>SYS.01 // ネオン・カタログ</span>
          </div>
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
            CATÁLOGO_TRILHA_NEON
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Exibindo{" "}
            <span className="font-mono text-base text-secondary">
              {String(technologies.length).padStart(2, "0")}
            </span>{" "}
            {technologies.length === 1 ? "módulo ativo" : "módulos ativos"} —{" "}
            {activeCategoryLabel}
          </CardDescription>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-end">
          <Badge
            variant="outline"
            className="border-primary/55 bg-primary/15 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-primary shadow-[0_0_16px_rgba(255,20,200,0.28)]"
          >
            {activeCategoryLabel}
          </Badge>
        </div>
      </CardHeader>

      <div className="ova-laser-line opacity-80" aria-hidden="true" />

      <CardContent className="p-6">
        {technologies.length === 0 ? (
          <div className="flex min-h-44 items-center justify-center rounded-xl border border-dashed border-secondary/35 bg-black/25 p-6 font-mono text-base tracking-widest text-muted-foreground">
            NENHUM_MÓDULO_ENCONTRADO_NESTA_CATEGORIA
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {technologies.map((tech, index) => (
              <article
                key={tech.slug}
                style={{ animationDelay: `${index * 45}ms` }}
                className="ova-holo-card ova-hud-frame group flex flex-col justify-between gap-4 rounded-xl p-4"
              >
                {/* Micro-telemetria superior do card */}
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground/80">
                  <span className="text-secondary/85">
                    MOD.{String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-primary/80">/{tech.slug}</span>
                </div>

                {/* Ícone + Título */}
                <div className="flex items-center gap-3.5">
                  <div className="ova-icon-dock flex size-13 shrink-0 items-center justify-center rounded-xl p-2 transition-all duration-300 group-hover:border-primary/70 group-hover:shadow-[0_0_20px_rgba(255,20,200,0.4)]">
                    <img
                      src={tech.img}
                      alt={`Logo ${tech.name}`}
                      loading="lazy"
                      className="size-8 object-contain drop-shadow-[0_0_8px_rgba(0,245,255,0.4)] transition-transform duration-300 group-hover:scale-115 group-hover:drop-shadow-[0_0_12px_rgba(255,20,200,0.7)]"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-mono text-xl font-bold tracking-wider text-foreground transition-colors group-hover:text-secondary">
                      {tech.name}
                    </h3>
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary/90">
                      {tech.categoryLabel}
                    </span>
                  </div>
                </div>

                {/* Descrição */}
                <p className="text-xs leading-relaxed text-muted-foreground/95">
                  {tech.summary}
                </p>

                {/* Rodapé HUD com linha laser e LED de status */}
                <div className="space-y-2.5 pt-1">
                  <div
                    className="h-px w-full bg-gradient-to-r from-secondary/40 via-primary/40 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="outline"
                      className="gap-1.5 border-[#c4ff00]/45 bg-[#c4ff00]/10 font-mono text-[11px] uppercase tracking-[0.16em] text-[#c4ff00]"
                    >
                      <span className="ova-led size-1.5 text-[#c4ff00]" />
                      {tech.status}
                    </Badge>
                    <span className="font-mono text-xs tracking-widest text-secondary/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-secondary">
                      READY &gt;&gt;
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

TechCatalog.propTypes = {
  technologies: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      categoryLabel: PropTypes.string.isRequired,
      img: PropTypes.string.isRequired,
      summary: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
    })
  ).isRequired,
  activeCategoryLabel: PropTypes.string.isRequired,
};
