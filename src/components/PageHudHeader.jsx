import PropTypes from "prop-types";
import {
  Card,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

/**
 * Cabeçalho HUD unificado Code Wave (Estudante + Adm Master):
 * ponto único de verdade para faixa superior, LED, micro-telemetria,
 * título terminal cromático com cursor (ova-cursor) e slot de ações.
 */
export function PageHudHeader({
  telemetry,
  title,
  description = null,
  actions = null,
  as = "h1",
  ledTone = "secondary",
  titleSize = "default",
  children = null,
}) {
  const HeadingTag = as;
  const telemetryColor =
    ledTone === "lime" ? "text-[#c4ff00]/90" : "text-secondary/85";
  const ledColor = ledTone === "lime" ? "text-[#c4ff00]" : "text-secondary";
  const headingClass =
    titleSize === "compact"
      ? "ova-chromatic-title ova-cursor font-mono text-2xl font-bold tracking-[0.12em] sm:text-3xl"
      : "ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl";

  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />
      <CardHeader className="flex flex-col gap-3 px-6 pt-5 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          {telemetry && (
            <div
              className={`flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] ${telemetryColor}`}
            >
              <span className={`ova-led size-1.5 ${ledColor}`} />
              <span>{telemetry}</span>
            </div>
          )}
          <HeadingTag className={headingClass}>{title}</HeadingTag>
          {description && (
            <CardDescription className="max-w-2xl text-sm text-foreground/80">
              {description}
            </CardDescription>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
            {actions}
          </div>
        )}
      </CardHeader>

      {children && (
        <>
          <div className="ova-laser-line opacity-75" aria-hidden="true" />
          {children}
        </>
      )}
    </Card>
  );
}

PageHudHeader.propTypes = {
  telemetry: PropTypes.string,
  title: PropTypes.node.isRequired,
  description: PropTypes.node,
  actions: PropTypes.node,
  as: PropTypes.oneOf(["h1", "h2"]),
  ledTone: PropTypes.oneOf(["secondary", "lime"]),
  titleSize: PropTypes.oneOf(["default", "compact"]),
  children: PropTypes.node,
};
