import PropTypes from "prop-types";
import { Link } from "react-router";
import { Layers, Lock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  COURSE_META,
  getTechnologyChecklistIds,
} from "@/lib/catalogConstants";

export function TechCatalog({
  technologies,
  journeyNameById = {},
  showJourneyTag = false,
  activeCategoryId,
  activeCategoryLabel,
  isExtraCategory = false,
  canAccessExtra = false,
  canRequestExtra = false,
  completedSet,
  loading = false,
}) {
  const isEspecialFilter = isExtraCategory || activeCategoryId === "especial";

  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />

      <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
            <span className="ova-led size-1.5 text-secondary" />
            <span>SYS.02 // コードウェーブ・カタログ</span>
          </div>
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
            CATÁLOGO_CODEWAVE
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Exibindo{" "}
            <span className="font-mono text-base text-secondary">
              {String(technologies.length).padStart(2, "0")}
            </span>{" "}
            {technologies.length === 1 ? "disciplina" : "disciplinas"} —{" "}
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

      <CardContent className="space-y-5 p-6">
        {isEspecialFilter && (
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-500/8 px-4 py-3 text-sm text-amber-100/95"
          >
            <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-300" />
            <p>{COURSE_META.extraModuleNote}</p>
          </div>
        )}

        {loading && technologies.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <Skeleton key={idx} className="h-64 w-full rounded-xl" />
            ))}
          </div>
        ) : technologies.length === 0 ? (
          <div className="flex min-h-44 items-center justify-center rounded-xl border border-dashed border-secondary/35 bg-black/25 p-6 font-mono text-base tracking-widest text-muted-foreground">
            NENHUM_MÓDULO_ENCONTRADO_NESTA_CATEGORIA
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {technologies.map((tech, index) => {
              const checklistIds = getTechnologyChecklistIds(tech);
              const totalCount = checklistIds.length;
              const doneCount = completedSet
                ? checklistIds.filter((id) => completedSet.has(id)).length
                : 0;
              const isLockedExtra = Boolean(tech.extra && !canAccessExtra);

              return (
                <Link
                  key={tech.slug}
                  to={`/trilha/${tech.slug}`}
                  style={{ animationDelay: `${index * 35}ms` }}
                  aria-label={`Abrir disciplina ${tech.name} (${totalCount} tópicos${
                    isLockedExtra ? ", módulo extra bloqueado" : ""
                  })`}
                  className="ova-holo-card ova-hud-frame group flex flex-col justify-between gap-4 rounded-xl p-5 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
                >
                  {/* Micro-telemetria superior */}
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground/80">
                    <span className="text-secondary/85">
                      DIS.{String(index + 1).padStart(2, "0")}
                    </span>
                    {tech.extra ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] tracking-[0.16em] ${
                          isLockedExtra
                            ? "border-amber-400/55 bg-amber-500/14 text-amber-300"
                            : "border-[#c4ff00]/55 bg-[#c4ff00]/12 text-[#c4ff00]"
                        }`}
                      >
                        {isLockedExtra && <Lock className="size-2.5" />}
                        {isLockedExtra
                          ? canRequestExtra
                            ? "DESBLOQUEAR"
                            : "EXTRA"
                          : "EXTRA // ON"}
                      </span>
                    ) : (
                      <span className="truncate text-primary/85">
                        {showJourneyTag && journeyNameById[tech.journeyId]
                          ? `${journeyNameById[tech.journeyId]} • ${tech.block}`
                          : tech.block}
                      </span>
                    )}
                  </div>

                  {/* Emblema vetorial grande centralizado */}
                  <div className="flex flex-1 flex-col items-center justify-center gap-4 py-3">
                    <div
                      className={`relative flex size-32 items-center justify-center rounded-2xl border p-4 transition-all duration-300 ${
                        isLockedExtra
                          ? "border-amber-400/35 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.12)_0%,rgba(255,20,200,0.05)_52%,transparent_75%)] group-hover:border-amber-400/70"
                          : "border-secondary/25 bg-[radial-gradient(circle_at_center,rgba(0,245,255,0.14)_0%,rgba(255,20,200,0.06)_52%,transparent_75%)] group-hover:border-secondary/65 group-hover:shadow-[0_0_28px_rgba(0,245,255,0.22),inset_0_0_20px_rgba(255,20,200,0.16)]"
                      }`}
                    >
                      {tech.img ? (
                        <img
                          src={tech.img}
                          alt={`Emblema ${tech.name}`}
                          width={96}
                          height={96}
                          loading="lazy"
                          className={`size-24 object-contain drop-shadow-[0_0_12px_rgba(0,245,255,0.32)] transition-transform duration-300 group-hover:scale-110 group-hover:drop-shadow-[0_0_18px_rgba(255,20,200,0.55)] ${
                            isLockedExtra ? "opacity-80" : ""
                          }`}
                        />
                      ) : (
                        <Layers className="size-16 text-secondary/75" />
                      )}
                    </div>

                    <h3 className="text-center font-mono text-2xl font-bold tracking-[0.14em] text-foreground transition-colors group-hover:text-secondary">
                      {tech.name}
                    </h3>
                  </div>

                  {/* Rodapé HUD */}
                  <div className="space-y-2.5 pt-1">
                    <div
                      className="h-px w-full bg-gradient-to-r from-secondary/40 via-primary/40 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="flex items-center justify-between font-mono text-xs tracking-[0.18em]">
                      <span
                        className={`inline-flex items-center gap-1.5 ${
                          isLockedExtra ? "text-amber-300" : "text-[#c4ff00]"
                        }`}
                      >
                        <span
                          className={`ova-led size-1.5 ${
                            isLockedExtra ? "text-amber-300" : "text-[#c4ff00]"
                          }`}
                        />
                        {isLockedExtra
                          ? "VITRINE"
                          : doneCount > 0
                            ? `${String(doneCount).padStart(2, "0")}/${String(
                                totalCount
                              ).padStart(2, "0")} CONCLUÍDOS`
                            : `${String(totalCount).padStart(2, "0")} ${
                                totalCount === 1 ? "ITEM" : "ITENS"
                              }`}
                      </span>
                      <span className="text-secondary/75 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-secondary">
                        {isLockedExtra ? "VER_EMENTA >>" : "ACESSAR >>"}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

TechCatalog.propTypes = {
  journeyNameById: PropTypes.object,
  showJourneyTag: PropTypes.bool,
  technologies: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      block: PropTypes.string.isRequired,
      extra: PropTypes.bool,
      img: PropTypes.string,
      modules: PropTypes.arrayOf(
        PropTypes.shape({
          id: PropTypes.string.isRequired,
          topics: PropTypes.arrayOf(PropTypes.string).isRequired,
        })
      ).isRequired,
    })
  ).isRequired,
  activeCategoryId: PropTypes.string.isRequired,
  activeCategoryLabel: PropTypes.string.isRequired,
  isExtraCategory: PropTypes.bool,
  canAccessExtra: PropTypes.bool,
  canRequestExtra: PropTypes.bool,
  completedSet: PropTypes.instanceOf(Set),
  loading: PropTypes.bool,
};
