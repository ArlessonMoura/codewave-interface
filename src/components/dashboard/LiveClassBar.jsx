import { useMemo } from "react";
import { CalendarDays, Download, Radio, Video } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  buildGoogleCalendarLinks,
  downloadCohortIcs,
  formatScheduleSummary,
  getNextClassOccurrence,
} from "@/lib/cohortSchedule";

/**
 * Faixa compacta HUD no topo do dashboard do estudante com:
 * - Radar multi-turma: escolhe automaticamente a próxima aula mais próxima no relógio
 *   entre todas as turmas ativas do estudante (ou a aula ao vivo agora)
 * - Botão direto para a sala do Google Meet
 * - Exportação universal .ics (sem exigir Gmail) + atalho Google opcional
 */
export function LiveClassBar() {
  const { cohort, cohorts } = useAuth();

  const candidateCohorts = useMemo(() => {
    const list =
      Array.isArray(cohorts) && cohorts.length > 0
        ? cohorts
        : cohort
          ? [cohort]
          : [];
    return list.filter(
      (c) =>
        (Array.isArray(c?.class_schedule) && c.class_schedule.length > 0) ||
        Boolean(c?.meeting_url?.trim())
    );
  }, [cohort, cohorts]);

  const selectedEntry = useMemo(() => {
    if (candidateCohorts.length === 0) return null;

    const evaluated = candidateCohorts.map((c) => {
      const hasSchedule =
        Array.isArray(c.class_schedule) && c.class_schedule.length > 0;
      const nextClass = hasSchedule
        ? getNextClassOccurrence(c.class_schedule)
        : null;
      return { cohort: c, hasSchedule, nextClass };
    });

    evaluated.sort((a, b) => {
      if (a.nextClass?.isLiveNow && !b.nextClass?.isLiveNow) return -1;
      if (!a.nextClass?.isLiveNow && b.nextClass?.isLiveNow) return 1;
      const aTime = a.nextClass?.startDate?.getTime?.() ?? Number.MAX_SAFE_INTEGER;
      const bTime = b.nextClass?.startDate?.getTime?.() ?? Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });

    return evaluated[0];
  }, [candidateCohorts]);

  const activeCohort = selectedEntry?.cohort ?? null;
  const hasSchedule = Boolean(selectedEntry?.hasSchedule);
  const nextClass = selectedEntry?.nextClass ?? null;
  const hasMeet = Boolean(activeCohort?.meeting_url?.trim());

  const scheduleSummary = useMemo(
    () =>
      hasSchedule && activeCohort
        ? formatScheduleSummary(activeCohort.class_schedule)
        : "",
    [activeCohort, hasSchedule]
  );

  const googleLinks = useMemo(
    () =>
      hasSchedule && activeCohort
        ? buildGoogleCalendarLinks(activeCohort)
        : [],
    [activeCohort, hasSchedule]
  );

  if (!activeCohort || (!hasSchedule && !hasMeet)) {
    return null;
  }

  function handleDownloadIcs() {
    downloadCohortIcs(activeCohort);
    toast.success("AGENDA_ICS_BAIXADA — ABRA_NO_SEU_CALENDÁRIO");
  }

  const isLive = Boolean(nextClass?.isLiveNow);
  const journeyName = activeCohort.journey?.name || "";

  return (
    <div
      role="region"
      aria-label="Próxima aula ao vivo da turma"
      className={`flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-2 text-xs backdrop-blur-md lg:px-6 ${
        isLive
          ? "border-[#c4ff00]/45 bg-[#c4ff00]/10 text-foreground"
          : "border-secondary/20 bg-black/35 text-foreground/90"
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] ${
            isLive ? "text-[#c4ff00]" : "text-secondary"
          }`}
        >
          <Radio className={`size-3.5 ${isLive ? "animate-pulse" : ""}`} />
          <span>
            {isLive
              ? nextClass?.isStartingSoon
                ? "COMEÇA_EM_BREVE"
                : "AULA_AO_VIVO"
              : "PRÓXIMA_AULA"}
          </span>
          <span className="hidden opacity-75 sm:inline">// ライブ</span>
        </span>

        {nextClass ? (
          <span className="font-mono text-xs text-foreground">
            <strong>
              {nextClass.dateLabel} • {nextClass.start}–{nextClass.end}
            </strong>
          </span>
        ) : (
          <span className="font-mono text-xs text-foreground">
            {activeCohort.name || activeCohort.code}
          </span>
        )}

        {(journeyName || activeCohort.code) && (
          <span className="hidden rounded border border-secondary/30 bg-secondary/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary sm:inline-block">
            {journeyName && candidateCohorts.length > 1
              ? `${journeyName} • ${activeCohort.code}`
              : activeCohort.code || journeyName}
          </span>
        )}

        {scheduleSummary && (
          <span
            title={`Grade semanal: ${scheduleSummary}`}
            className="hidden text-xs text-muted-foreground xl:inline"
          >
            ({scheduleSummary})
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasMeet && (
          <a
            href={activeCohort.meeting_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors ${
              isLive
                ? "border-[#c4ff00]/75 bg-[#c4ff00]/20 text-[#c4ff00] shadow-[0_0_14px_rgba(196,255,0,0.28)] hover:bg-[#c4ff00]/30"
                : "border-secondary/50 bg-secondary/12 text-secondary hover:bg-secondary/22"
            }`}
          >
            <Video className="size-3.5" />
            ENTRAR_NO_MEET
          </a>
        )}

        {hasSchedule && (
          <button
            type="button"
            onClick={handleDownloadIcs}
            title="Arquivo universal .ics (Apple Calendar, Outlook, Samsung, Google)"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-secondary/35 bg-black/45 px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-foreground/90 transition-colors hover:border-secondary hover:text-secondary"
          >
            <Download className="size-3" />
            AGENDA (.ICS)
          </button>
        )}

        {googleLinks.length === 1 ? (
          <a
            href={googleLinks[0].url}
            target="_blank"
            rel="noopener noreferrer"
            title="Opcional: abrir direto no Google Agenda"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-primary transition-colors hover:bg-primary/20"
          >
            <CalendarDays className="size-3" />
            GOOGLE
          </a>
        ) : (
          googleLinks.map((link) => (
            <a
              key={link.key}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`Adicionar ${link.label} no Google Agenda`}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-primary transition-colors hover:bg-primary/20"
            >
              <CalendarDays className="size-3" />
              GOOGLE {link.label}
            </a>
          ))
        )}
      </div>
    </div>
  );
}
