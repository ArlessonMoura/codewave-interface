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
    <Card id="catalogo" className="border-border/60 bg-card/85">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="font-mono text-2xl tracking-wider text-foreground">
            CATÁLOGO_TRILHA_NEON
          </CardTitle>
          <CardDescription>
            Exibindo {technologies.length}{" "}
            {technologies.length === 1 ? "tecnologia" : "tecnologias"} —{" "}
            {activeCategoryLabel}
          </CardDescription>
        </div>
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 font-mono uppercase tracking-wider text-primary"
        >
          {activeCategoryLabel}
        </Badge>
      </CardHeader>

      <CardContent>
        {technologies.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
            Nenhuma tecnologia encontrada para o filtro selecionado.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {technologies.map((tech) => (
              <article
                key={tech.slug}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-border/60 bg-background/60 p-4 transition-all hover:border-secondary/60 hover:bg-accent/40 hover:shadow-[0_0_24px_rgba(0,245,255,0.12)]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-muted/60 p-2">
                    <img
                      src={tech.img}
                      alt={`Logo ${tech.name}`}
                      loading="lazy"
                      className="size-8 object-contain transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-foreground">
                      {tech.name}
                    </h3>
                    <span className="font-mono text-xs uppercase tracking-wider text-secondary">
                      {tech.categoryLabel}
                    </span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {tech.summary}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <Badge
                    variant="outline"
                    className="border-emerald-400/30 bg-emerald-500/10 text-[11px] text-emerald-300"
                  >
                    {tech.status}
                  </Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    /{tech.slug}
                  </span>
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
