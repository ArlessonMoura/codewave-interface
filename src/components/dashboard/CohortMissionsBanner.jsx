import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  Clock,
  ExternalLink,
  Megaphone,
  Target,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cohortEngagementService } from "@/services/cohortEngagementService";

function formatDueDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isInternalRoute(url = "") {
  return typeof url === "string" && url.startsWith("/");
}

/**
 * Exibe Missão da Semana e Avisos ativos da turma do estudante.
 * Se não houver nenhum item ativo, não renderiza nada (zero ruído visual).
 */
export function CohortMissionsBanner() {
  const { cohort, isDevPreview } = useAuth();
  const [items, setItems] = useState([]);
  const [dismissedIds, setDismissedIds] = useState([]);

  useEffect(() => {
    let active = true;
    cohortEngagementService
      .loadStudentMissions({
        cohortId: cohort?.id ?? null,
        isDevPreview,
      })
      .then((list) => {
        if (active) setItems(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setItems([]);
      });

    return () => {
      active = false;
    };
  }, [cohort?.id, isDevPreview]);

  const visibleItems = items.filter((item) => !dismissedIds.includes(item.id));
  if (visibleItems.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Missão da semana e avisos da turma"
      className="space-y-2 border-b border-secondary/20 bg-black/25 px-4 py-2.5 backdrop-blur-md lg:px-6"
    >
      {visibleItems.map((item) => {
        const isMission = item.kind === "mission";
        const dueLabel = formatDueDate(item.due_at);
        const hasAction = Boolean(item.action_url?.trim());
        const actionLabel = item.action_label?.trim() || "ABRIR_LINK";

        return (
          <div
            key={item.id}
            className={`flex flex-col gap-2 rounded-xl border px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between ${
              isMission
                ? "border-secondary/45 bg-secondary/8"
                : "border-amber-400/45 bg-amber-500/8"
            }`}
          >
            <div className="flex min-w-0 items-start gap-2.5">
              {isMission ? (
                <Target className="mt-0.5 size-4 shrink-0 text-secondary" />
              ) : (
                <Megaphone className="mt-0.5 size-4 shrink-0 text-amber-300" />
              )}

              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-mono text-[11px] font-bold uppercase tracking-[0.18em] ${
                      isMission ? "text-secondary" : "text-amber-300"
                    }`}
                  >
                    {isMission
                      ? "MISSÃO_DA_SEMANA // ミッション"
                      : "AVISO_DA_TURMA // アラート"}
                  </span>
                  {dueLabel && (
                    <span className="inline-flex items-center gap-1 rounded border border-secondary/35 bg-black/45 px-1.5 py-0.5 font-mono text-[10px] text-foreground/90">
                      <Clock className="size-3 text-secondary" />
                      Prazo: {dueLabel}
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                {item.body && (
                  <p className="text-xs leading-relaxed text-foreground/80">
                    {item.body}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
              {hasAction &&
                (isInternalRoute(item.action_url) ? (
                  <Link
                    to={item.action_url}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-secondary/50 bg-secondary/15 px-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-secondary transition-colors hover:bg-secondary/25"
                  >
                    {actionLabel}
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                ) : (
                  <a
                    href={item.action_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-secondary/50 bg-secondary/15 px-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-secondary transition-colors hover:bg-secondary/25"
                  >
                    {actionLabel}
                    <ExternalLink className="size-3.5" />
                  </a>
                ))}

              {!isMission && (
                <button
                  type="button"
                  aria-label="Dispensar aviso nesta sessão"
                  onClick={() =>
                    setDismissedIds((prev) => [...prev, item.id])
                  }
                  className="rounded-md p-1 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
